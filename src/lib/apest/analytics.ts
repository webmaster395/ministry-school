import type { ApestAdminGroup, ApestAdminResult, ApestAdminStudent, ApestInvolvement } from "./admin.ts";
import { APEST_CODES, type ApestCode, type ApestScoreUnit } from "./config.ts";

export const APEST_PRIVACY_MINIMUM = 5;

export type ApestAdminTab = "all" | "associated" | "unassociated" | "declared" | "managers" | "collaborators" | "statistics";

export type ApestFilters = {
  query: string;
  groupId: string;
  accountStatus: string;
  gender: string;
  involvement: string;
  ministryId: string;
  serviceId: string;
  dominantCode: string;
  secondaryCode: string;
  publicationStatus: string;
  dateFrom: string;
  dateTo: string;
};

export const EMPTY_APEST_FILTERS: ApestFilters = {
  query: "",
  groupId: "",
  accountStatus: "",
  gender: "",
  involvement: "",
  ministryId: "",
  serviceId: "",
  dominantCode: "",
  secondaryCode: "",
  publicationStatus: "",
  dateFrom: "",
  dateTo: "",
};

function normalized(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr").trim();
}

export type ApestSummaryMetric = { results: number; people: number };
export type ApestResultsSummary = {
  total: ApestSummaryMetric;
  published: ApestSummaryMetric;
  pendingPublication: ApestSummaryMetric;
  unmatched: ApestSummaryMetric;
  review: ApestSummaryMetric;
};

function uniquePersonKey(result: ApestAdminResult) {
  if (result.userId) return `account:${result.userId}`;
  const identity = `${normalized(result.participantEmail)}|${normalized(result.rawName)}`;
  return identity === "|" ? `result:${result.id}` : `source:${identity}`;
}

function metric(rows: ApestAdminResult[]): ApestSummaryMetric {
  return {
    results: rows.length,
    people: new Set(rows.map(uniquePersonKey)).size,
  };
}

export function summarizeApestResults(results: ApestAdminResult[]): ApestResultsSummary {
  const published = results.filter((result) => result.publicationStatus === "published");
  const pendingPublication = results.filter((result) =>
    Boolean(result.userId)
    && result.publicationStatus === "draft"
    && result.verificationStatus === "verified"
    && ["automatic", "validated"].includes(result.matchStatus),
  );
  const unmatched = results.filter((result) => result.matchStatus === "unmatched");
  const review = results.filter((result) =>
    result.matchStatus === "review" || result.verificationStatus === "pending",
  );
  return {
    total: metric(results),
    published: metric(published),
    pendingPublication: metric(pendingPublication),
    unmatched: metric(unmatched),
    review: metric(review),
  };
}

export function studentMatchesApestPopulation(student: ApestAdminStudent, filters: ApestFilters, tab: ApestAdminTab = "all") {
  if (tab === "managers" && student.involvement !== "manager") return false;
  if (tab === "collaborators" && student.involvement !== "collaborator") return false;
  if (filters.groupId && !student.groupIds.includes(filters.groupId)) return false;
  if (filters.accountStatus && student.accountStatus !== filters.accountStatus) return false;
  if (filters.gender && (student.gender ?? "unknown") !== filters.gender) return false;
  if (filters.involvement && student.involvement !== filters.involvement) return false;
  if (filters.ministryId && student.ministryId !== filters.ministryId) return false;
  if (filters.serviceId && student.serviceId !== filters.serviceId) return false;
  return true;
}

export function filterApestResults(
  results: ApestAdminResult[],
  students: ApestAdminStudent[],
  filters: ApestFilters,
  tab: ApestAdminTab = "all",
) {
  const studentById = new Map(students.map((student) => [student.id, student]));
  const query = normalized(filters.query);
  return results.filter((result) => {
    const account = result.userId ? studentById.get(result.userId) : undefined;
    if (tab === "associated" && !result.userId) return false;
    if (tab === "unassociated" && result.userId) return false;
    if (tab === "declared" && result.sourceType !== "student_declared") return false;
    if ((tab === "managers" || tab === "collaborators") && (!account || !studentMatchesApestPopulation(account, filters, tab))) return false;
    if (tab !== "managers" && tab !== "collaborators" && account && !studentMatchesApestPopulation(account, filters, tab)) return false;
    if (!account && (filters.groupId || filters.accountStatus || filters.gender || filters.involvement || filters.ministryId || filters.serviceId)) return false;
    if (query) {
      const haystack = normalized(`${result.rawName} ${result.participantEmail} ${account?.fullName ?? ""} ${account?.email ?? ""}`);
      if (!haystack.includes(query)) return false;
    }
    if (filters.dominantCode && !result.dominantCodes.includes(filters.dominantCode as ApestCode)) return false;
    if (filters.secondaryCode && !result.secondaryCodes.includes(filters.secondaryCode as ApestCode)) return false;
    if (filters.publicationStatus && result.publicationStatus !== filters.publicationStatus) return false;
    if (filters.dateFrom && (!result.testDate || result.testDate.slice(0, 10) < filters.dateFrom)) return false;
    if (filters.dateTo && (!result.testDate || result.testDate.slice(0, 10) > filters.dateTo)) return false;
    return true;
  });
}

export type ApestDistributionRow = { code: ApestCode; count: number; percentage: number };
export type ApestCombinationRow = { key: string; dominant: ApestCode[]; secondary: ApestCode[]; count: number; percentage: number };
export type ApestGroupParticipation = { id: string; name: string; eligible: number; participants: number; rate: number | null };
export type ApestComparisonPopulation = {
  id: string;
  name: string;
  size: number;
  scoreUnit: ApestScoreUnit | "mixed" | null;
  averages: Record<ApestCode, number | null>;
  dominant: Record<ApestCode, number>;
};

function percentage(value: number, total: number) {
  return total ? Math.round((value / total) * 1000) / 10 : 0;
}

function average(values: number[]) {
  return values.length ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) / 100 : null;
}

function scoreUnitOf(results: ApestAdminResult[]): ApestScoreUnit | "mixed" | null {
  const units = [...new Set(results.map((result) => result.scoreUnit))];
  return units.length === 1 ? units[0] : units.length ? "mixed" : null;
}

function comparisonPopulation(id: string, name: string, results: ApestAdminResult[]): ApestComparisonPopulation {
  const scoreUnit = scoreUnitOf(results);
  return {
    id,
    name,
    size: results.length,
    scoreUnit,
    averages: Object.fromEntries(APEST_CODES.map((code) => [code, scoreUnit === "mixed" ? null : average(results.map((result) => result.scores[code]))])) as Record<ApestCode, number | null>,
    dominant: Object.fromEntries(APEST_CODES.map((code) => [code, results.filter((result) => result.dominantCodes.includes(code)).length])) as Record<ApestCode, number>,
  };
}

export function computeApestAnalytics(
  results: ApestAdminResult[],
  students: ApestAdminStudent[],
  groups: ApestAdminGroup[],
  filters: ApestFilters = EMPTY_APEST_FILTERS,
  tab: ApestAdminTab = "all",
) {
  const filtered = filterApestResults(results, students, filters, tab === "statistics" ? "all" : tab);
  const studentById = new Map(students.map((student) => [student.id, student]));
  const associatedUserIds = new Set(filtered.map((result) => result.userId).filter((id): id is string => Boolean(id)));
  const eligibleStudents = students.filter((student) => student.accountStatus !== "deactivated" && studentMatchesApestPopulation(student, filters, tab));
  const participatingStudents = eligibleStudents.filter((student) => associatedUserIds.has(student.id)).length;
  const dominant: ApestDistributionRow[] = APEST_CODES.map((code) => {
    const count = filtered.filter((result) => result.dominantCodes.includes(code)).length;
    return { code, count, percentage: percentage(count, filtered.length) };
  });
  const secondary: ApestDistributionRow[] = APEST_CODES.map((code) => {
    const count = filtered.filter((result) => result.secondaryCodes.includes(code)).length;
    return { code, count, percentage: percentage(count, filtered.length) };
  });
  const scoreUnit = scoreUnitOf(filtered);
  const averages = Object.fromEntries(APEST_CODES.map((code) => [code, scoreUnit === "mixed" ? null : average(filtered.map((result) => result.scores[code]))])) as Record<ApestCode, number | null>;
  const combinationCounts = new Map<string, { dominant: ApestCode[]; secondary: ApestCode[]; count: number }>();
  for (const result of filtered) {
    const key = `${result.dominantCodes.join("+")}|${result.secondaryCodes.join("+") || "aucune"}`;
    const current = combinationCounts.get(key);
    if (current) current.count += 1;
    else combinationCounts.set(key, { dominant: result.dominantCodes, secondary: result.secondaryCodes, count: 1 });
  }
  const combinations: ApestCombinationRow[] = [...combinationCounts.entries()]
    .map(([key, value]) => ({ key, ...value, percentage: percentage(value.count, filtered.length) }))
    .sort((left, right) => right.count - left.count || left.key.localeCompare(right.key, "fr"));
  const tieCount = filtered.filter((result) => result.dominantCodes.length > 1).length;
  const demographics = ["femme", "homme", "unknown"].map((gender) => {
    const population = filtered.filter((result) => {
      const student = result.userId ? studentById.get(result.userId) : undefined;
      return student && (student.gender ?? "unknown") === gender;
    });
    return {
      gender,
      count: population.length,
      dominant: Object.fromEntries(APEST_CODES.map((code) => [code, population.filter((result) => result.dominantCodes.includes(code)).length])) as Record<ApestCode, number>,
    };
  });
  const groupParticipation: ApestGroupParticipation[] = groups.map((group) => {
    const population = eligibleStudents.filter((student) => student.groupIds.includes(group.id));
    const tested = new Set(population.filter((student) => associatedUserIds.has(student.id)).map((student) => student.id));
    return { id: group.id, name: group.name, eligible: population.length, participants: tested.size, rate: population.length ? percentage(tested.size, population.length) : null };
  }).filter((group) => group.eligible > 0);

  const comparisonDefinitions: Array<{ id: string; name: string; test: (student: ApestAdminStudent) => boolean }> = [
    { id: "all", name: "Ensemble des étudiants", test: () => true },
    { id: "managers", name: "Managers", test: (student) => student.involvement === "manager" },
    { id: "collaborators", name: "Collaborateurs", test: (student) => student.involvement === "collaborator" },
    { id: "equipiers", name: "Équipiers", test: (student) => student.involvement === "equipier" },
    { id: "ministry-leads", name: "Responsables de ministère", test: (student) => student.isMinistryLead },
    { id: "service-leads", name: "Responsables de service", test: (student) => student.isServiceLead },
    ...groups.map((group) => ({ id: `group:${group.id}`, name: group.name, test: (student: ApestAdminStudent) => student.groupIds.includes(group.id) })),
    ...[...new Map(students.filter((student) => student.ministryId && student.ministryName).map((student) => [student.ministryId!, student.ministryName!])).entries()].map(([id, name]) => ({ id: `ministry:${id}`, name: `Ministère : ${name}`, test: (student: ApestAdminStudent) => student.ministryId === id })),
    ...[...new Map(students.filter((student) => student.serviceId && student.serviceName).map((student) => [student.serviceId!, student.serviceName!])).entries()].map(([id, name]) => ({ id: `service:${id}`, name: `Service : ${name}`, test: (student: ApestAdminStudent) => student.serviceId === id })),
  ];
  const comparisons = comparisonDefinitions.map((definition) => comparisonPopulation(
    definition.id,
    definition.name,
    filtered.filter((result) => {
      const student = result.userId ? studentById.get(result.userId) : undefined;
      return Boolean(student && definition.test(student));
    }),
  )).filter((population) => population.size > 0);
  const represented = [...dominant].sort((left, right) => right.count - left.count);
  return {
    filtered,
    total: filtered.length,
    associated: filtered.filter((result) => result.userId).length,
    unassociated: filtered.filter((result) => !result.userId).length,
    published: filtered.filter((result) => result.publicationStatus === "published").length,
    eligibleStudents: eligibleStudents.length,
    participatingStudents,
    participationRate: eligibleStudents.length ? percentage(participatingStudents, eligibleStudents.length) : null,
    dominant,
    secondary,
    averages,
    scoreUnit,
    mostRepresented: represented[0]?.count ? represented.filter((row) => row.count === represented[0].count).map((row) => row.code) : [],
    leastRepresented: represented.length && represented.at(-1)?.count != null ? represented.filter((row) => row.count === represented.at(-1)?.count).map((row) => row.code) : [],
    combinations,
    tieCount,
    tiePercentage: percentage(tieCount, filtered.length),
    demographics,
    groupParticipation,
    comparisons,
  };
}

export const APEST_INVOLVEMENT_LABELS: Record<ApestInvolvement, string> = {
  manager: "Manager",
  collaborator: "Collaborateur",
  equipier: "Équipier",
  none: "Aucun engagement déclaré",
  unknown: "Non renseigné",
};
