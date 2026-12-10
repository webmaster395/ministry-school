import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { ApestCode, ApestScoreUnit, ApestScores } from "./config";

export type StudentApestResult = {
  id: string;
  firstName: string;
  completedAt: string;
  testDate: string | null;
  scores: ApestScores;
  scoreUnit: ApestScoreUnit;
  dominantCodes: ApestCode[];
  secondaryCodes: ApestCode[];
};

export type StudentApestJourneyState = {
  hasPublishedResult: boolean;
  pendingDeclaration: null | {
    id: string;
    submittedAt: string;
    verificationStatus: "pending" | "verified" | "rejected";
  };
  attempt: null | {
    id: string;
    status: "in_progress" | "awaiting_scoring";
    currentQuestionNumber: number;
    answerCount: number;
  };
};

export async function getStudentApestResult(): Promise<StudentApestResult | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("student_apest_result");
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") return null;
    throw new Error(`Chargement du résultat APEST impossible : ${error.message}`);
  }
  return data && typeof data === "object" ? data as unknown as StudentApestResult : null;
}

export async function getStudentApestJourneyState(): Promise<StudentApestJourneyState> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("student_apest_journey_state");
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") {
      return { hasPublishedResult: false, pendingDeclaration: null, attempt: null };
    }
    throw new Error(`Chargement du parcours APEST impossible : ${error.message}`);
  }
  return (data ?? { hasPublishedResult: false, pendingDeclaration: null, attempt: null }) as StudentApestJourneyState;
}
