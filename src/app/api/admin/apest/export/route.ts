import { getViewer } from "@/lib/data/viewer";
import { getApestAdminData } from "@/lib/apest/admin";
import { APEST_CODES, APEST_PROFILES, formatApestCodes } from "@/lib/apest/config";
import { APEST_PRIVACY_MINIMUM, computeApestAnalytics, EMPTY_APEST_FILTERS, filterApestResults, type ApestAdminTab, type ApestFilters } from "@/lib/apest/analytics";
import { createApestCsv, createApestXlsx, type ApestExportCell } from "@/lib/apest/export";

export const dynamic = "force-dynamic";

type ExportRequest = {
  format?: "csv" | "xlsx";
  scope?: "all" | "current" | "unassociated" | "statistics";
  tab?: ApestAdminTab;
  filters?: Partial<ApestFilters>;
};

function resultRows(results: ReturnType<typeof filterApestResults>, students: Awaited<ReturnType<typeof getApestAdminData>>["students"]) {
  const studentById = new Map(students.map((student) => [student.id, student]));
  const header: ApestExportCell[] = ["Participant", "E-mail du test", "Compte Ministry School", "E-mail du compte", "A", "P", "E", "S", "T", "Unité", "Sensibilité dominante", "Sensibilité secondaire", "Correspondance", "Publication", "Date du test", "Genre", "Implication", "Ministère", "Service", "Groupes"];
  return [header, ...results.map((result) => {
    const account = result.userId ? studentById.get(result.userId) : undefined;
    return [
      result.rawName,
      result.participantEmail,
      account?.fullName ?? "",
      account?.email ?? "",
      ...APEST_CODES.map((code) => result.scores[code]),
      result.scoreUnit === "percentage" ? "Pourcentage" : "Valeur brute",
      formatApestCodes(result.dominantCodes),
      formatApestCodes(result.secondaryCodes),
      result.matchStatus,
      result.publicationStatus === "published" ? "Publié" : "Non publié",
      result.testDate?.slice(0, 10) ?? "",
      account?.gender === "femme" ? "Femme" : account?.gender === "homme" ? "Homme" : "Non renseigné",
      account?.involvement ?? "",
      account?.ministryName ?? "",
      account?.serviceName ?? "",
      account?.groupNames.join(", ") ?? "",
    ];
  })];
}

function statisticsRows(data: Awaited<ReturnType<typeof getApestAdminData>>, filters: ApestFilters) {
  const analytics = computeApestAnalytics(data.results, data.students, data.groups, filters, "statistics");
  const rows: ApestExportCell[][] = [
    ["Indicateur", "Périmètre", "Valeur"],
    ["Participants analysés", "Filtres sélectionnés", analytics.total],
    ["Résultats associés", "Filtres sélectionnés", analytics.associated],
    ["Résultats non associés", "Filtres sélectionnés", analytics.unassociated],
    ["Résultats publiés", "Filtres sélectionnés", analytics.published],
    ["Taux de participation", "Étudiants correspondant aux filtres démographiques", analytics.participationRate == null ? "Non disponible" : `${analytics.participationRate} %`],
    [],
    ["Sensibilité", "Dominante", "Part dominante", "Secondaire", "Part secondaire", "Score moyen"],
    ...APEST_CODES.map((code) => {
      const dominant = analytics.dominant.find((row) => row.code === code)!;
      const secondary = analytics.secondary.find((row) => row.code === code)!;
      return [APEST_PROFILES[code].label, dominant.count, `${dominant.percentage} %`, secondary.count, `${secondary.percentage} %`, analytics.averages[code] ?? "Non disponible"];
    }),
    [],
    ["Combinaison dominante", "Combinaison secondaire", "Effectif", "Part"],
    ...analytics.combinations.map((row) => [formatApestCodes(row.dominant), formatApestCodes(row.secondary) || "Aucune", row.count, `${row.percentage} %`]),
    [],
    ["Groupe", "Étudiants éligibles", "Participants associés", "Taux de participation"],
    ...analytics.groupParticipation.map((row) => row.eligible < APEST_PRIVACY_MINIMUM
      ? [row.name, "Effectif insuffisant", "Masqué", "Masqué"]
      : [row.name, row.eligible, row.participants, row.rate == null ? "Non disponible" : `${row.rate} %`]),
  ];
  return rows;
}

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer?.roles.superAdmin) return Response.json({ error: "Accès refusé." }, { status: 403 });
  const body = await request.json().catch(() => null) as ExportRequest | null;
  const format = body?.format === "xlsx" ? "xlsx" : "csv";
  const scope = body?.scope ?? "current";
  const tab = body?.tab ?? "all";
  const filters: ApestFilters = { ...EMPTY_APEST_FILTERS, ...(body?.filters ?? {}) };
  const data = await getApestAdminData();
  const exportedResults = scope === "all"
    ? data.results
    : filterApestResults(data.results, data.students, filters, scope === "unassociated" ? "unassociated" : tab);
  const rows = scope === "statistics" ? statisticsRows(data, filters) : resultRows(exportedResults, data.students);
  const date = new Date().toISOString().slice(0, 10);
  const basename = scope === "statistics" ? `statistiques-apest-${date}` : `resultats-apest-${date}`;
  if (format === "xlsx") {
    const bytes = createApestXlsx(rows, scope === "statistics" ? "Statistiques APEST" : "Résultats APEST");
    return new Response(new Blob([bytes]), {
      headers: {
        "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "content-disposition": `attachment; filename="${basename}.xlsx"`,
        "cache-control": "no-store",
      },
    });
  }
  return new Response(createApestCsv(rows), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${basename}.csv"`,
      "cache-control": "no-store",
    },
  });
}
