import { getViewer } from "@/lib/data/viewer";
import { createServiceClient } from "@/lib/supabase/service";
import { APEST_QUESTIONNAIRE, APEST_QUESTIONNAIRE_ENABLED, findApestAnswer, getApestQuestion } from "@/lib/apest/questionnaire";
import { toPublicApestQuestion } from "@/lib/apest/questionnaire-public";

export const dynamic = "force-dynamic";

type Body = { attemptId?: string; questionNumber?: number; answerId?: number };

function error(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}
export async function POST(request: Request) {
  if (!APEST_QUESTIONNAIRE_ENABLED) return error("Le questionnaire APEST n’est pas encore ouvert.", 503);
  const viewer = await getViewer();
  if (!viewer || viewer.deactivated) return error("Accès refusé.", 403);
  const body = await request.json().catch(() => null) as Body | null;
  if (!body?.attemptId || !Number.isInteger(body.questionNumber) || !Number.isInteger(body.answerId)) return error("Réponse invalide.");
  const question = getApestQuestion(body.questionNumber!);
  const answer = findApestAnswer(body.questionNumber!, body.answerId!);
  if (!question || !answer) return error("Cette proposition ne correspond pas à la question affichée.");

  const service = createServiceClient();
  const { data, error: saveError } = await service.rpc("submit_apest_questionnaire_answer", {
    p_user_id: viewer.id,
    p_attempt_id: body.attemptId,
    p_question_id: question.id,
    p_question_number: question.number,
    p_answer_id: answer.id,
    p_profile_code: answer.profile,
  });
  if (saveError) {
    if (["23505", "22023", "55000"].includes(saveError.code)) return error("Cette réponse est déjà validée et ne peut plus être modifiée.", 409);
    return error("La réponse n’a pas pu être enregistrée.", 500);
  }

  const state = data as { nextQuestionNumber: number; answerCount: number; status: string };
  const next = state.status === "in_progress" ? getApestQuestion(state.nextQuestionNumber) : null;
  const sectionIndex = next ? Math.floor((next.number - 1) / 10) : 0;
  return Response.json({
    ...state,
    question: next ? toPublicApestQuestion(next, sectionIndex + 1, APEST_QUESTIONNAIRE[sectionIndex].nameFr) : null,
  });
}
