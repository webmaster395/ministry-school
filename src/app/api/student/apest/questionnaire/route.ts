import { getViewer } from "@/lib/data/viewer";
import { createServiceClient } from "@/lib/supabase/service";
import { APEST_QUESTIONNAIRE_ENABLED, APEST_QUESTIONNAIRE_VERSION, getApestQuestion } from "@/lib/apest/questionnaire";
import { toPublicApestQuestion } from "@/lib/apest/questionnaire-public";
import { APEST_QUESTIONNAIRE } from "@/lib/apest/questionnaire";

export const dynamic = "force-dynamic";

function error(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}
function publicQuestion(number: number) {
  const question = getApestQuestion(number);
  if (!question) return null;
  const sectionIndex = Math.floor((number - 1) / 10);
  const section = APEST_QUESTIONNAIRE[sectionIndex];
  return toPublicApestQuestion(question, sectionIndex + 1, section.nameFr);
}

export async function POST() {
  if (!APEST_QUESTIONNAIRE_ENABLED) return error("Le questionnaire APEST n’est pas encore ouvert.", 503);
  const viewer = await getViewer();
  if (!viewer || viewer.deactivated) return error("Accès refusé.", 403);
  const service = createServiceClient();

  const [{ data: result }, { data: current }] = await Promise.all([
    service.from("apest_results").select("id").eq("user_id", viewer.id).neq("verification_status", "rejected").limit(1).maybeSingle(),
    service.from("apest_questionnaire_attempts").select("id,status,current_question_number,answer_count").eq("user_id", viewer.id).in("status", ["in_progress", "awaiting_scoring"]).maybeSingle(),
  ]);
  if (result) return error("Un résultat APEST est déjà rattaché à ton compte.", 409);
  if (current) return Response.json({
    attemptId: current.id,
    status: current.status,
    answerCount: current.answer_count,
    question: current.status === "in_progress" ? publicQuestion(current.current_question_number) : null,
  });

  const { data: created, error: createError } = await service.from("apest_questionnaire_attempts").insert({
    user_id: viewer.id,
    questionnaire_version: APEST_QUESTIONNAIRE_VERSION,
    status: "in_progress",
    current_question_number: 1,
    answer_count: 0,
  }).select("id,status,current_question_number,answer_count").single();
  if (createError || !created) return error("Impossible de démarrer le questionnaire.", 500);
  return Response.json({ attemptId: created.id, status: created.status, answerCount: 0, question: publicQuestion(1) }, { status: 201 });
}
