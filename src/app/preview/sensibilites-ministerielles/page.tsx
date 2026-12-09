import { notFound } from "next/navigation";
import ApestResultExperience from "@/app/etudiant/identite/sensibilites-ministerielles/ResultExperience";
import type { StudentApestResult } from "@/lib/apest/student";

const previewResult: StudentApestResult = {
  id: "preview-apest-result",
  firstName: "Rose-Alice",
  completedAt: "2026-12-09T12:00:00.000Z",
  testDate: "2026-12-09T12:00:00.000Z",
  scores: { A: 44, P: 28, E: 10, S: 7, T: 37 },
  scoreUnit: "raw",
  dominantCodes: ["A"],
  secondaryCodes: ["T"],
};

export default function ApestStudentPreviewPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <ApestResultExperience result={previewResult} backHref="/preview/mon-identite" />;
}
