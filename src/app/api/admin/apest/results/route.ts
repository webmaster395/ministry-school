import { getViewer } from "@/lib/data/viewer";
import { createServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

type Action = "associate" | "dissociate" | "publish" | "unpublish" | "publishMany";

function responseError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function PATCH(request: Request) {
  const viewer = await getViewer();
  if (!viewer?.roles.superAdmin) return responseError("Accès refusé.", 403);
  const body = await request.json().catch(() => null) as { action?: Action; resultId?: string; userId?: string; resultIds?: string[] } | null;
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
    const { error } = await service.from("apest_results").update({ publication_status: "published", published_at: now, published_by: viewer.id }).in("id", eligibleIds);
    if (error) return responseError("Publication groupée impossible.", 500);
    await service.from("apest_result_events").insert(eligibleIds.map((id) => ({ result_id: id, action: "published", actor_id: viewer.id, details: { grouped: true } })));
    return Response.json({ updated: eligibleIds.length });
  }

  if (!body.resultId) return responseError("Résultat manquant.");
  const { data: current, error: currentError } = await service.from("apest_results").select("id,user_id,match_status,publication_status").eq("id", body.resultId).maybeSingle();
  if (currentError || !current) return responseError("Résultat introuvable.", 404);

  if (body.action === "associate") {
    if (!body.userId) return responseError("Compte étudiant manquant.");
    const { data: student } = await service.from("profiles").select("id,role,deactivated,is_test_account").eq("id", body.userId).maybeSingle();
    if (!student || student.role !== "student" || student.deactivated || student.is_test_account) return responseError("Ce compte étudiant n’est pas disponible.");
    const now = new Date().toISOString();
    const { error } = await service.from("apest_results").update({ user_id: student.id, match_status: "validated", match_reason: "Association validée manuellement", matched_at: now, matched_by: viewer.id, publication_status: "draft", published_at: null, published_by: null }).eq("id", current.id);
    if (error) return responseError("Association impossible.", 500);
    await service.from("apest_result_events").insert({ result_id: current.id, action: "associated", actor_id: viewer.id, details: { previousUserId: current.user_id, userId: student.id, unpublished: current.publication_status === "published" } });
    return Response.json({ updated: 1 });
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
    const { error } = await service.from("apest_results").update({ publication_status: "published", published_at: now, published_by: viewer.id }).eq("id", current.id);
    if (error) return responseError("Publication impossible.", 500);
    await service.from("apest_result_events").insert({ result_id: current.id, action: "published", actor_id: viewer.id });
    return Response.json({ updated: 1 });
  }

  const { error } = await service.from("apest_results").update({ publication_status: "draft", published_at: null, published_by: null }).eq("id", current.id);
  if (error) return responseError("Dépublication impossible.", 500);
  await service.from("apest_result_events").insert({ result_id: current.id, action: "unpublished", actor_id: viewer.id });
  return Response.json({ updated: 1 });
}
