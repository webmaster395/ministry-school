import { redirect } from "next/navigation";
import AppsStudioShell, { StudioPageHeader } from "@/components/apps-studio/AppsStudioShell";
import ApestResultsManager from "@/components/apps-studio/ApestResultsManager";
import { getViewer } from "@/lib/data/viewer";
import { getApestAdminData } from "@/lib/apest/admin";

export const dynamic = "force-dynamic";

export default async function ApestResultsAdminPage() {
  const viewer = await getViewer();
  if (!viewer?.roles.superAdmin) redirect("/etudiant");
  const data = await getApestAdminData();
  return <AppsStudioShell active="results" appTab="results" appSlug="resultats-apest" appName="Résultats APEST" appIconUrl="/landing/ministry-icons-transparent.png" hasResults hasEditor={false} hasSettings={false}>
    <StudioPageHeader eyebrow="OUTIL ADMINISTRATIF" title="Résultats APEST" description="Importez les résultats, vérifiez les rapprochements avec les comptes étudiants et maîtrisez leur publication dans Qui je suis." />
    <ApestResultsManager
      results={data.results}
      students={data.students}
      imports={data.imports as ImportSummary[]}
      groups={data.groups}
      ministries={data.ministries}
      services={data.services}
    />
  </AppsStudioShell>;
}

type ImportSummary = { id: string; file_name: string; row_count: number; imported_count: number; duplicate_count: number; error_count: number; created_at: string };
