import { getStudentApestJourneyState, getStudentApestResult } from "@/lib/apest/student";
import ApestResultExperience from "./ResultExperience";
import ApestEntryExperience from "./ApestEntryExperience";

export const dynamic = "force-dynamic";

export default async function ApestStudentResultPage() {
  const [result, journey] = await Promise.all([
    getStudentApestResult(),
    getStudentApestJourneyState(),
  ]);
  if (result) return <ApestResultExperience result={result} />;
  return <ApestEntryExperience pendingDeclaration={journey.pendingDeclaration} />;
}
