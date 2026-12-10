import { getViewer } from "@/lib/data/viewer";
import { createServiceClient } from "@/lib/supabase/service";
import { parseManualApestInput, type ManualApestInput } from "@/lib/apest/manual";

export const dynamic = "force-dynamic";

type Action = "associate" | "dissociate" | "publish" | "unpublish" | "publishMany" | "update";
type ManualBody = ManualApestInput;

function responseError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

function manualInputError(error: unknown) {
  const message = error instanceof Error ? error.message : "SAISIE_INVALIDE";
  if (message === "IDENTITE_INCOMPLETE") return responseError("Renseignez le prénom, le nom, l’adresse e-mail et le compte étudiant.");
  if (message === "DATE_INVALIDE") return responseError("La date du test est invalide.");
  if (message.startsWith("SCORE_")) return responseError(`Le score ${message.split("_")[1]} doit être compris entre 0 et ${message.split("_")[3] ?? "50"}.`);
  return responseError("La saisie manuelle est invalide.");
}

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer?.roles.superAdmin) return responseError("Accès refusé.", 403);
  const body = await request.json().catch(() => null) as ManualBody | null;
  if (!body) return responseError("Données manquantes.");

  let input;
  try {
    input = parseManualApestInput({ ...body, scoreUnit: "raw" });
  } catch (error) {
    return manualInputError(error);
  }
  if (!input.userId) return responseError("Sélectionnez un compte étudiant.");

  const service = createServiceClient();
  const [{ data: student }, { data: duplicate }] = await Promise.all([
    service.from("profiles").select("id,role,deactivated,is_test_account").eq("id", input.userId).maybeSingle(),
    service.from("apest_results").select("id").eq("source_fingerprint", input.fingerprint).maybeSingle(),
  ]);
  if (!student || !["student", "admin"].includes(student.role) || student.deactivated || student.is_test_account) return responseError("Ce compte Ministry School n’est pas disponible.");
  if (duplicate) return responseError("Ce résultat existe déjà. Ouvrez-le pour le modifier.", 409);

  const now = new Date().toISOString();
  const { data: createdImport, error: importError } = await service.from("apest_imports").insert({
    file_name: "Saisie manuelle",
    file_hash: `manual:${input.fingerprint}:${now}`,
    column_mapping: { manual: true },
    row_count: 1,
    imported_count: 1,
    duplicate_count: 0,
    error_count: 0,
    imported_by: viewer.id,
  }).select("id").single();
  if (importError || !createdImport) return responseError("Impossible de créer la saisie manuelle.", 500);

  const { data: created, error: createError } = await service.from("apest_results").insert({
    import_id: createdImport.id,
    source_row: 2,
    source_type: "admin_manual",
    verification_status: "verified",
    source_fingerprint: input.fingerprint,
    raw_name: input.rawName,
    participant_first_name: input.firstName,
    participant_last_name: input.lastName,
    participant_email: input.email,
    score_a: input.scores.A,
    score_p: input.scores.P,
    score_e: input.scores.E,
    score_s: input.scores.S,
    score_t: input.scores.T,
    score_unit: input.scoreUnit,
    test_date: input.testDate,
    dominant_codes: input.ranking.dominant,
    secondary_codes: input.ranking.secondary,
    raw_data: { source: "manual" },
    user_id: student.id,
    suggested_user_ids: [student.id],
    match_status: "validated",
    match_reason: "Résultat saisi et associé manuellement",
    match_confidence: 1,
    matched_at: now,
    matched_by: viewer.id,
    publication_status: "published",
    published_at: now,
    published_by: viewer.id,
  }).select("id").single();
  if (createError || !created) {
    await service.from("apest_imports").delete().eq("id", createdImport.id);
    return responseError(createError?.code === "23505" ? "Ce résultat existe déjà." : "Impossible d’enregistrer le résultat.", createError?.code === "23505" ? 409 : 500);
  }

  const events = [
    { result_id: created.id, import_id: createdImport.id, action: "imported", actor_id: viewer.id, details: { manual: true } },
    { result_id: created.id, import_id: createdImport.id, action: "associated", actor_id: viewer.id, details: { userId: student.id, manual: true } },
    { result_id: created.id, import_id: createdImport.id, action: "published", actor_id: viewer.id, details: { manual: true, automatic: true } },
  ];
  await service.from("apest_result_events").insert(events);
  return Response.json({ id: created.id, published: true }, { status: 201 });
}

export async function PATCH(request: Request) {
  const viewer = await getViewer();
  if (!viewer?.roles.superAdmin) return responseError("Accès refusé.", 403);
  const body = await request.json().catch(() => null) as (ManualBody & { action?: Action; resultId?: string; resultIds?: string[] }) | null;
  if (!body?.action) return responseError("Action manquante.");
  const service = createServiceClient();

  if (body.action === "publishMany") {
    const ids = [...new Set((body.resultIds ?? []).filter(Boolean))].slice(0, 500);
    if (!ids.length) return responseError("Sélectionnez au moins un résultat.");
    const { data: eligible, error: readError } = await service.from("apest_results").select("id").in("id", ids).not("user_id", "is", null).in("match_status", ["automatic", "validated"]);
    if (readError) return responseError("Impossible de vérifier la sélection.", 500);
    const eligibleIds = (eligible ?? []).map((row) => row.id);
    if (!eligibleIds.length) return responseError("Aucun résultat associé et validé dans la sélection.");
    const now = new Date().toISOString();
    const { error } = await service.from("apest_results").update({ publication_status: "published", verification_status: "verified", published_at: now, published_by: viewer.id }).in("id", eligibleIds);
    if (error) return responseError("Publication groupée impossible.", 500);
    await service.from("apest_result_events").insert(eligibleIds.map((id) => ({ result_id: id, action: "published", actor_id: viewer.id, details: { grouped: true } })));
    return Response.json({ updated: eligibleIds.length });
  }

  if (!body.resultId) return responseError("Résultat manquant.");
  const { data: current, error: currentError } = await service.from("apest_results").select("id,user_id,match_status,publication_status,raw_name,participant_first_name,participant_last_name,participant_email,score_a,score_p,score_e,score_s,score_t,score_unit,test_date").eq("id", body.resultId).maybeSingle();
  if (currentError || !current) return responseError("Résultat introuvable.", 404);

  if (body.action === "update") {
    let input;
    try {
      input = parseManualApestInput({ ...body, userId: current.user_id ?? "", scoreUnit: current.score_unit });
    } catch (error) {
      return manualInputError(error);
    }
    const now = new Date().toISOString();
    const { error } = await service.from("apest_results").update({
      raw_name: input.rawName,
      participant_first_name: input.firstName,
      participant_last_name: input.lastName,
      participant_email: input.email,
      score_a: input.scores.A,
      score_p: input.scores.P,
      score_e: input.scores.E,
      score_s: input.scores.S,
      score_t: input.scores.T,
      score_unit: input.scoreUnit,
      test_date: input.testDate,
      dominant_codes: input.ranking.dominant,
      secondary_codes: input.ranking.secondary,
      publication_status: "draft",
      published_at: null,
      published_by: null,
    }).eq("id", current.id);
    if (error) return responseError("Modification impossible.", 500);
    await service.from("apest_result_events").insert({
      result_id: current.id,
      action: "updated",
      actor_id: viewer.id,
      details: {
        previous: { name: current.raw_name, email: current.participant_email, scores: { A: current.score_a, P: current.score_p, E: current.score_e, S: current.score_s, T: current.score_t }, testDate: current.test_date },
        current: { name: input.rawName, email: input.email, scores: input.scores, testDate: input.testDate },
        unpublished: current.publication_status === "published",
        updatedAt: now,
      },
    });
    return Response.json({ updated: 1, unpublished: current.publication_status === "published" });
  }

  if (body.action === "associate") {
    if (!body.userId) return responseError("Compte étudiant manquant.");
    const { data: student } = await service.from("profiles").select("id,role,deactivated,is_test_account").eq("id", body.userId).maybeSingle();
    if (!student || !["student", "admin"].includes(student.role) || student.deactivated || student.is_test_account) return responseError("Ce compte Ministry School n’est pas disponible.");
    const now = new Date().toISOString();
    const { error } = await service.from("apest_results").update({ user_id: student.id, match_status: "validated", match_reason: "Association validée manuellement", match_confidence: 1, matched_at: now, matched_by: viewer.id, verification_status: "verified", publication_status: "published", published_at: now, published_by: viewer.id }).eq("id", current.id);
    if (error) return responseError("Association impossible.", 500);
    await service.from("apest_result_events").insert([
      { result_id: current.id, action: "associated", actor_id: viewer.id, details: { previousUserId: current.user_id, userId: student.id, automaticallyPublished: true } },
      { result_id: current.id, action: "published", actor_id: viewer.id, details: { automatic: true, reason: "validated_association" } },
    ]);
    return Response.json({ updated: 1, published: true });
  }

  if (body.action === "dissociate") {
    const { error } = await service.from("apest_results").update({ user_id: null, match_status: "review", match_reason: "Association retirée par l’administration", matched_at: null, matched_by: null, publication_status: "draft", published_at: null, published_by: null }).eq("id", current.id);
    if (error) return responseError("Dissociation impossible.", 500);
    await service.from("apest_result_events").insert({ result_id: current.id, action: "dissociated", actor_id: viewer.id, details: { previousUserId: current.user_id, unpublished: current.publication_status === "published" } });
    return Response.json({ updated: 1 });
  }

  if (body.action === "publish") {
    if (!current.user_id || !["automatic", "validated"].includes(current.match_status)) return responseError("Validez d’abord l’association à un compte étudiant.");
    const now = new Date().toISOString();
    const { error } = await service.from("apest_results").update({ publication_status: "published", verification_status: "verified", published_at: now, published_by: viewer.id }).eq("id", current.id);
    if (error) return responseError("Publication impossible.", 500);
    await service.from("apest_result_events").insert({ result_id: current.id, action: "published", actor_id: viewer.id });
    return Response.json({ updated: 1 });
  }

  const { error } = await service.from("apest_results").update({ publication_status: "draft", published_at: null, published_by: null }).eq("id", current.id);
  if (error) return responseError("Dépublication impossible.", 500);
  await service.from("apest_result_events").insert({ result_id: current.id, action: "unpublished", actor_id: viewer.id });
  return Response.json({ updated: 1 });
}
