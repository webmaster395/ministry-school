import { getViewer } from "@/lib/data/viewer";
import { parseManualApestInput } from "@/lib/apest/manual";
import { createServiceClient } from "@/lib/supabase/service";
import type { ApestCode } from "@/lib/apest/config";

export const dynamic = "force-dynamic";

type Body = { scores?: Partial<Record<ApestCode, number>> };

function error(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}
export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer || viewer.deactivated) return error("Accès refusé.", 403);
  const body = await request.json().catch(() => null) as Body | null;
  if (!body?.scores) return error("Les cinq scores sont requis.");

  const service = createServiceClient();
  const [{ data: account }, { data: existing }] = await Promise.all([
    service.auth.admin.getUserById(viewer.id),
    service.from("apest_results").select("id,publication_status,verification_status").eq("user_id", viewer.id).neq("verification_status", "rejected").limit(1).maybeSingle(),
  ]);
  if (existing) return error("Un résultat APEST est déjà rattaché à ton compte.", 409);
  const email = account.user?.email ?? "";

  let input;
  try {
    const nameParts = viewer.fullName.trim().split(/\s+/).filter(Boolean);
    input = parseManualApestInput({
      firstName: nameParts[0] ?? "",
      lastName: nameParts.slice(1).join(" ") || nameParts[0] || "",
      email,
      userId: viewer.id,
      scoreUnit: "raw",
      scores: body.scores as Record<ApestCode, number>,
    });
  } catch {
    return error("Chaque score doit être compris entre 0 et 50.");
  }

  const now = new Date().toISOString();
  const { data: created, error: createError } = await service.from("apest_results").insert({
    import_id: null,
    source_row: null,
    source_fingerprint: `student:${viewer.id}:${input.fingerprint}`,
    source_type: "student_declared",
    verification_status: "pending",
    raw_name: input.rawName,
    participant_first_name: input.firstName,
    participant_last_name: input.lastName,
    participant_email: input.email,
    score_a: input.scores.A,
    score_p: input.scores.P,
    score_e: input.scores.E,
    score_s: input.scores.S,
    score_t: input.scores.T,
    score_unit: "raw",
    test_date: null,
    dominant_codes: input.ranking.dominant,
    secondary_codes: input.ranking.secondary,
    raw_data: { source: "student_declared", declaredAt: now },
    user_id: viewer.id,
    suggested_user_ids: [viewer.id],
    match_status: "validated",
    match_reason: "Résultat déclaré par l’étudiant depuis son compte authentifié",
    match_confidence: 1,
    matched_at: now,
    matched_by: viewer.id,
    publication_status: "draft",
  }).select("id").single();
  if (createError || !created) {
    return error(createError?.code === "23505" ? "Ces résultats ont déjà été enregistrés." : "Impossible d’enregistrer les résultats.", createError?.code === "23505" ? 409 : 500);
  }

  await service.from("apest_result_events").insert({
    result_id: created.id,
    action: "declared",
    actor_id: viewer.id,
    details: { source: "student_declared", awaitingVerification: true },
  });
  return Response.json({ id: created.id, status: "pending" }, { status: 201 });
}
