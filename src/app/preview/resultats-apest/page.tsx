import { notFound } from "next/navigation";
import ApestResultsManager from "@/components/apps-studio/ApestResultsManager";
import { rankApestScores, type ApestScores } from "@/lib/apest/config";
import type { ApestAdminGroup, ApestAdminResult, ApestAdminStudent } from "@/lib/apest/admin";

const groups: ApestAdminGroup[] = [
  { id: "g-jeunes", name: "Équipe Jeunes", category: "involvements" },
  { id: "g-accueil", name: "Accueil dimanche", category: "involvements" },
  { id: "g-leaders", name: "Responsables 2026", category: "responsibilities" },
];

const names = ["Camille Martin", "Sarah Diallo", "David Leroy", "Léa Bernard", "Samuel Moreau", "Inès Robert", "Nathan Petit", "Julie Fontaine", "Mathieu Roux", "Esther Simon", "Noémie Laurent", "Thomas Michel"];
const scoreSets: ApestScores[] = [
  { A: 74, P: 52, E: 89, S: 65, T: 43 }, { A: 82, P: 67, E: 54, S: 60, T: 49 },
  { A: 45, P: 86, E: 52, S: 66, T: 61 }, { A: 58, P: 48, E: 62, S: 88, T: 55 },
  { A: 66, P: 57, E: 64, S: 52, T: 85 }, { A: 71, P: 71, E: 59, S: 62, T: 50 },
  { A: 52, P: 63, E: 84, S: 68, T: 56 }, { A: 61, P: 46, E: 55, S: 81, T: 69 },
  { A: 79, P: 54, E: 70, S: 49, T: 64 }, { A: 48, P: 75, E: 58, S: 72, T: 60 },
  { A: 57, P: 61, E: 77, S: 77, T: 53 }, { A: 69, P: 58, E: 63, S: 55, T: 80 },
];

const students: ApestAdminStudent[] = names.map((fullName, index) => ({
  id: `preview-student-${index + 1}`,
  fullName,
  email: `${fullName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, ".")}@example.test`,
  role: index === 11 ? "admin" : "student",
  isSuperAdmin: index === 11,
  gender: index % 3 === 0 ? null : index % 2 === 0 ? "homme" : "femme",
  accountStatus: index === 11 ? "pending" : "active",
  involvement: index < 5 ? "manager" : index < 9 ? "collaborator" : "equipier",
  ministryId: index % 2 ? "ministry-p" : "ministry-a",
  ministryName: index % 2 ? "Prophétique" : "Apostolique",
  serviceId: index % 3 ? "service-jeunes" : "service-accueil",
  serviceName: index % 3 ? "Jeunes" : "Accueil",
  groupIds: index % 2 ? ["g-jeunes"] : index % 3 ? ["g-accueil", "g-leaders"] : ["g-accueil"],
  groupNames: index % 2 ? ["Équipe Jeunes"] : index % 3 ? ["Accueil dimanche", "Responsables 2026"] : ["Accueil dimanche"],
  isMinistryLead: index === 0 || index === 1,
  isServiceLead: index === 2 || index === 3,
}));

const results: ApestAdminResult[] = scoreSets.map((scores, index) => {
  const ranking = rankApestScores(scores);
  const associated = index < 10;
  return {
    id: `preview-result-${index + 1}`,
    importId: "preview-import",
    sourceRow: index + 2,
    sourceType: "imported",
    verificationStatus: "verified",
    rawName: names[index],
    firstName: names[index].split(" ")[0],
    lastName: names[index].split(" ").slice(1).join(" "),
    participantEmail: index === 10 ? "adresse.differente@example.test" : students[index].email,
    scores,
    scoreUnit: "percentage",
    testDate: `2026-12-${String(index + 1).padStart(2, "0")}T10:00:00.000Z`,
    dominantCodes: ranking.dominant,
    secondaryCodes: ranking.secondary,
    userId: associated ? students[index].id : null,
    suggestedUserIds: associated ? [students[index].id] : index === 10 ? [students[index].id] : [],
    matchStatus: associated ? (index < 7 ? "automatic" : "validated") : index === 10 ? "review" : "unmatched",
    matchReason: associated ? "Adresse e-mail identique et identité cohérente" : index === 10 ? "Nom et prénom identiques, adresse e-mail différente" : "Aucun compte correspondant trouvé",
    matchConfidence: associated ? 1 : index === 10 ? 0.96 : null,
    publicationStatus: index < 6 ? "published" : "draft",
    createdAt: "2026-12-09T10:00:00.000Z",
    publishedAt: index < 6 ? "2026-12-09T11:00:00.000Z" : null,
  };
});

export default function ApestAdminPreviewPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <main className="min-h-screen bg-surface px-4 py-8 sm:px-8"><div className="mx-auto max-w-[1500px] space-y-6"><div className="rounded-2xl bg-[#27302f] px-5 py-4 text-white"><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-white/65">Prévisualisation locale super admin</p><h1 className="font-title mt-1 text-2xl">Administration, Outils, Résultats APEST</h1><p className="mt-1 text-xs text-white/70">Données fictives de démonstration. Aucun résultat réel n’est modifié ou publié.</p></div><ApestResultsManager results={results} students={students} imports={[]} groups={groups} ministries={[{ id: "ministry-a", name: "Apostolique" }, { id: "ministry-p", name: "Prophétique" }]} services={[{ id: "service-accueil", name: "Accueil" }, { id: "service-jeunes", name: "Jeunes" }]} /></div></main>;
}
