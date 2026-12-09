import { redirect } from "next/navigation";
import { getStudentApestResult } from "@/lib/apest/student";
import ApestResultExperience from "./ResultExperience";

export const dynamic = "force-dynamic";

export default async function ApestStudentResultPage() {
  const result = await getStudentApestResult();
  if (!result) redirect("/etudiant/identite");
  return <ApestResultExperience result={result} />;
}
