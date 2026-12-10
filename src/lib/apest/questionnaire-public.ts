import type { ApestQuestionnaireQuestion } from "./questionnaire";

export type PublicApestQuestion = {
  id: number;
  number: number;
  prompt: string;
  section: {
    number: number;
    name: string;
    questionInSection: number;
  };
  answers: Array<{ id: number; text: string }>;
};

export function toPublicApestQuestion(
  question: ApestQuestionnaireQuestion,
  sectionNumber: number,
  sectionName: string,
): PublicApestQuestion {
  return {
    id: question.id,
    number: question.number,
    prompt: question.promptFr,
    section: {
      number: sectionNumber,
      name: sectionName,
      questionInSection: ((question.number - 1) % 10) + 1,
    },
    answers: question.answers.map((answer) => ({ id: answer.id, text: answer.textFr })),
  };
}
