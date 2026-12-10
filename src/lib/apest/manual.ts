import { createHash } from "node:crypto";
import { APEST_CODES, type ApestScores, rankApestScores } from "./config.ts";
import { normalizeApestEmail, normalizeApestText } from "./matching.ts";

export type ManualApestInput = {
  firstName?: unknown;
  lastName?: unknown;
  email?: unknown;
  userId?: unknown;
  testDate?: unknown;
  scoreUnit?: unknown;
  scores?: Partial<Record<(typeof APEST_CODES)[number], unknown>>;
};

export type ValidManualApestInput = {
  firstName: string;
  lastName: string;
  rawName: string;
  email: string;
  userId: string;
  testDate: string | null;
  scoreUnit: "raw" | "percentage";
  scores: ApestScores;
  ranking: ReturnType<typeof rankApestScores>;
  fingerprint: string;
};

function cleanText(value: unknown) {
  return String(value ?? "").trim().replace(/\s+/g, " ");
}

export function parseManualApestInput(input: ManualApestInput): ValidManualApestInput {
  const firstName = cleanText(input.firstName);
  const lastName = cleanText(input.lastName);
  const rawName = `${firstName} ${lastName}`.trim();
  const email = normalizeApestEmail(cleanText(input.email));
  const userId = cleanText(input.userId);
  const scoreUnit = input.scoreUnit === "percentage" ? "percentage" : "raw";
  const maximum = scoreUnit === "percentage" ? 100 : 50;
  if (!firstName || !lastName || !email.includes("@")) throw new Error("IDENTITE_INCOMPLETE");

  const scores = Object.fromEntries(APEST_CODES.map((code) => {
    const value = Number(input.scores?.[code]);
    if (!Number.isFinite(value) || value < 0 || value > maximum) throw new Error(`SCORE_${code}_INVALIDE_${maximum}`);
    return [code, value];
  })) as ApestScores;

  const rawDate = cleanText(input.testDate);
  const parsedDate = rawDate ? new Date(`${rawDate}T12:00:00.000Z`) : null;
  if (parsedDate && Number.isNaN(parsedDate.getTime())) throw new Error("DATE_INVALIDE");
  const testDate = parsedDate?.toISOString() ?? null;
  const ranking = rankApestScores(scores);
  const fingerprint = createHash("sha256").update([
    normalizeApestText(rawName), email, testDate ?? "", ...APEST_CODES.map((code) => String(scores[code])),
  ].join("|")).digest("hex");

  return { firstName, lastName, rawName, email, userId, testDate, scoreUnit, scores, ranking, fingerprint };
}
