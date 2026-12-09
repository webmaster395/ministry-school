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

export async function getStudentApestResult(): Promise<StudentApestResult | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("student_apest_result");
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") return null;
    throw new Error(`Chargement du résultat APEST impossible : ${error.message}`);
  }
  return data && typeof data === "object" ? data as unknown as StudentApestResult : null;
}
