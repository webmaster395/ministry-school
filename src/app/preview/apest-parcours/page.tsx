import { notFound } from "next/navigation";
import ApestEntryExperience from "@/app/etudiant/identite/sensibilites-ministerielles/ApestEntryExperience";

export default function ApestJourneyPreviewPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <ApestEntryExperience pendingDeclaration={null} />;
}
