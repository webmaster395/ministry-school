import { getViewer } from "@/lib/data/viewer";
import { createServiceClient } from "@/lib/supabase/service";
import { getApestStudentAccounts } from "@/lib/apest/admin";
import { rankApestScores } from "@/lib/apest/config";
import { apestFileHash, parseApestRows, readApestWorkbook, suggestApestColumnMapping, validateApestColumnMapping, type ApestColumnMapping } from "@/lib/apest/import";
import { matchApestParticipant } from "@/lib/apest/matching";

export const dynamic = "force-dynamic";

function errorResponse(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer?.roles.superAdmin) return errorResponse("Accès refusé.", 403);

  const formData = await request.formData();
  const file = formData.get("file");
  const mode = formData.get("mode") === "import" ? "import" : "preview";
  if (!(file instanceof File)) return errorResponse("Choisissez un fichier CSV ou Excel.");
  if (file.size > 10 * 1024 * 1024) return errorResponse("Le fichier dépasse la limite de 10 Mo.", 413);

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const table = readApestWorkbook(buffer, file.name);
    const suggestedMapping = suggestApestColumnMapping(table.headers);
    const mapping = mode === "import"
      ? JSON.parse(String(formData.get("mapping") ?? "{}")) as ApestColumnMapping
      : suggestedMapping;

    if (mode === "preview") {
      const missing = validateApestColumnMapping(mapping);
      const parsed = missing.length ? null : parseApestRows(table, mapping);
      return Response.json({
        headers: table.headers,
        mapping: suggestedMapping,
        rowCount: table.rows.filter((row) => row.some((value) => String(value ?? "").trim())).length,
        validCount: parsed?.rows.length ?? 0,
        missing,
        errors: parsed?.errors.slice(0, 20) ?? [],
        scoreUnit: parsed?.scoreUnit ?? "raw",
        preview: parsed?.rows.slice(0, 5).map((row) => ({ name: row.rawName, email: row.email, scores: row.scores, testDate: row.testDate })) ?? [],
      });
    }

    const parsed = parseApestRows(table, mapping);
    if (!parsed.rows.length) return errorResponse("Aucune ligne valide à importer.");
    const service = createServiceClient();
    const students = await getApestStudentAccounts(service, { activeOnly: true });
    const uniqueRows = [...new Map(parsed.rows.map((row) => [row.fingerprint, row])).values()];
    const fingerprints = uniqueRows.map((row) => row.fingerprint);
    const { data: alreadyImported } = await service.from("apest_results").select("id,source_fingerprint").in("source_fingerprint", fingerprints);
    const existingByFingerprint = new Map((alreadyImported ?? []).map((row) => [row.source_fingerprint, row.id]));
    const newRows = uniqueRows.filter((row) => !existingByFingerprint.has(row.fingerprint));

    const { data: createdImport, error: importError } = await service.from("apest_imports").insert({
      file_name: file.name,
      file_hash: apestFileHash(buffer),
      column_mapping: mapping,
      row_count: parsed.rows.length,
      imported_count: newRows.length,
      duplicate_count: parsed.rows.length - newRows.length,
      error_count: parsed.errors.length,
      imported_by: viewer.id,
    }).select("id").single();
    if (importError || !createdImport) throw new Error(importError?.message ?? "IMPORT_NON_CREE");

    const payloads = newRows.map((row) => {
      const match = matchApestParticipant({ name: row.rawName, email: row.email }, students);
      const ranking = rankApestScores(row.scores);
      return {
        import_id: createdImport.id,
        source_row: row.sourceRow,
        source_fingerprint: row.fingerprint,
        raw_name: row.rawName,
        participant_first_name: row.firstName,
        participant_last_name: row.lastName,
        participant_email: row.email,
        score_a: row.scores.A,
        score_p: row.scores.P,
        score_e: row.scores.E,
        score_s: row.scores.S,
        score_t: row.scores.T,
        score_unit: row.scoreUnit,
        test_date: row.testDate,
        dominant_codes: ranking.dominant,
        secondary_codes: ranking.secondary,
        raw_data: row.rawData,
        user_id: match.userId,
        suggested_user_ids: match.suggestions,
        match_status: match.status,
        match_reason: match.reason,
        match_confidence: match.confidence,
        matched_at: match.userId ? new Date().toISOString() : null,
        matched_by: match.userId ? viewer.id : null,
      };
    });
    const { data: inserted, error: insertError } = payloads.length
      ? await service.from("apest_results").upsert(payloads, { onConflict: "source_fingerprint", ignoreDuplicates: true }).select("id,source_fingerprint")
      : { data: [], error: null };
    if (insertError) throw new Error(insertError.message);

    const insertedRows = inserted ?? [];
    const insertedByFingerprint = new Map(insertedRows.map((result) => [result.source_fingerprint, result.id]));
    const importedEvents = insertedRows.map((result) => ({ result_id: result.id, import_id: createdImport.id, action: "imported", actor_id: viewer.id, details: { fileName: file.name } }));
    const automaticAssociationEvents = payloads
      .filter((row) => row.match_status === "automatic" && row.user_id && insertedByFingerprint.has(row.source_fingerprint))
      .map((row) => ({ result_id: insertedByFingerprint.get(row.source_fingerprint), import_id: createdImport.id, action: "associated", actor_id: viewer.id, details: { userId: row.user_id, automatic: true } }));
    const duplicateEvents = parsed.rows
      .filter((row, index, rows) => rows.findIndex((candidate) => candidate.fingerprint === row.fingerprint) !== index || existingByFingerprint.has(row.fingerprint))
      .map((row) => ({ result_id: existingByFingerprint.get(row.fingerprint) ?? null, import_id: createdImport.id, action: "duplicate_detected", actor_id: viewer.id, details: { sourceRow: row.sourceRow, fingerprint: row.fingerprint } }));
    const events = [...importedEvents, ...automaticAssociationEvents, ...duplicateEvents];
    if (events.length) await service.from("apest_result_events").insert(events);

    const actualImported = insertedRows.length;
    const actualDuplicates = parsed.rows.length - actualImported;
    await service.from("apest_imports").update({ imported_count: actualImported, duplicate_count: actualDuplicates }).eq("id", createdImport.id);
    return Response.json({
      importId: createdImport.id,
      imported: actualImported,
      duplicates: actualDuplicates,
      errors: parsed.errors,
      automaticMatches: payloads.filter((row) => row.match_status === "automatic").length,
      reviewMatches: payloads.filter((row) => row.match_status === "review").length,
      unmatched: payloads.filter((row) => row.match_status === "unmatched").length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Import impossible.";
    if (message.startsWith("COLONNES_MANQUANTES")) return errorResponse(`Correspondance incomplète : ${message.split(":")[1]}.`);
    if (message === "FORMAT_NON_PRIS_EN_CHARGE") return errorResponse("Utilisez un fichier .csv ou .xlsx.");
    if (message === "FICHIER_EXCEL_TROP_VOLUMINEUX") return errorResponse("Le contenu décompressé du fichier Excel dépasse la limite autorisée.", 413);
    return errorResponse(`Import impossible : ${message}`, 500);
  }
}
