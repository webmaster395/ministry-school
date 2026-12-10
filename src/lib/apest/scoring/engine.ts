import type { ApestCode, ApestScores } from "../config";

export const APEST_SCORING_STATUS = "awaiting_official_5q_grid" as const;

export type OfficialApestWeight = {
  questionId: number;
  answerId: number;
  profile: ApestCode;
  points: number;
  bucket?: "1" | "3" | "5";
};

export type OfficialApestScoringGrid = {
  provider: "5Q Central";
  version: string;
  maximumScore: 50;
  weights: OfficialApestWeight[];
};

export type ApestSelectedAnswer = {
  questionId: number;
  answerId: number;
  profile: ApestCode;
};

export type ApestScoringResult = {
  scores: ApestScores;
  maximumScore: 50;
  scoringVersion: string;
};

export class OfficialApestGridMissingError extends Error {
  constructor() {
    super("La grille de notation officielle 5Q n’est pas encore configurée.");
    this.name = "OfficialApestGridMissingError";
  }
}
/**
 * Point d'extension volontairement non implémenté. La future grille officielle
 * sera injectée ici sans modifier le questionnaire ni la restitution.
 */
export function scoreWithOfficialApestGrid(
  _answers: ApestSelectedAnswer[],
  grid: OfficialApestScoringGrid | null,
): ApestScoringResult {
  if (!grid) throw new OfficialApestGridMissingError();
  throw new Error("Le moteur officiel 5Q doit être validé avant son activation.");
}
