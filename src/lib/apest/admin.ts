import "server-only";

import { createServiceClient } from "@/lib/supabase/service";
import { parseMlkEngagement } from "@/lib/mlk-engagement";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ApestCode, ApestScoreUnit, ApestScores } from "./config";

export type ApestAccountStatus = "active" | "pending" | "deactivated";
export type ApestInvolvement = "manager" | "collaborator" | "equipier" | "none" | "unknown";
export type ApestAdminGroup = { id: string; name: string; category: string };
export type ApestAdminDirectoryItem = { id: string; name: string };
export type ApestAdminStudent = {
  id: string;
  fullName: string;
  email: string;
  role: "student" | "admin";
  isSuperAdmin: boolean;
  gender: "homme" | "femme" | null;
  accountStatus: ApestAccountStatus;
  involvement: ApestInvolvement;
  ministryId: string | null;
  ministryName: string | null;
  serviceId: string | null;
  serviceName: string | null;
  groupIds: string[];
  groupNames: string[];
  isMinistryLead: boolean;
  isServiceLead: boolean;
};

type StudentAccountOptions = { activeOnly?: boolean };

export async function getApestStudentAccounts(service: SupabaseClient, options: StudentAccountOptions = {}): Promise<ApestAdminStudent[]> {
  let profileQuery = service.from("profiles").select("id,full_name,role,is_super_admin,gender,email_confirmed,deactivated,is_test_account,notification_prefs,ministry_id,service_id,ministry_lead_of,is_service_lead").in("role", ["student", "admin"]).eq("is_test_account", false).order("full_name");
  if (options.activeOnly) profileQuery = profileQuery.eq("deactivated", false);
  const [profilesResponse, ministriesResponse, servicesResponse, groupsResponse, membershipsResponse] = await Promise.all([
    profileQuery,
    service.from("ministries").select("id,name").order("name"),
    service.from("services").select("id,name").order("name"),
    service.from("user_lists").select("id,name,category").order("name"),
    service.from("user_list_members").select("list_id,user_id"),
  ]);
  const { data: profiles, error } = profilesResponse;
  if (error) throw new Error(`Chargement des comptes étudiants impossible : ${error.message}`);
  const ministryById = new Map((ministriesResponse.data ?? []).map((item) => [item.id, item.name]));
  const serviceById = new Map((servicesResponse.data ?? []).map((item) => [item.id, item.name]));
  const groupById = new Map((groupsResponse.data ?? []).map((item) => [item.id, item.name]));
  const groupIdsByUser = new Map<string, string[]>();
  for (const membership of membershipsResponse.data ?? []) {
    const current = groupIdsByUser.get(membership.user_id) ?? [];
    current.push(membership.list_id);
    groupIdsByUser.set(membership.user_id, current);
  }
  const emailById = new Map<string, string>();
  for (let page = 1; page <= 20; page += 1) {
    const response = await service.auth.admin.listUsers({ page, perPage: 1000 });
    if (response.error) throw new Error(`Chargement des adresses étudiantes impossible : ${response.error.message}`);
    for (const user of response.data.users) emailById.set(user.id, user.email ?? "");
    if (response.data.users.length < 1000) break;
  }
  return (profiles ?? []).map((profile) => {
    const engagement = parseMlkEngagement(profile.notification_prefs);
    const groupIds = groupIdsByUser.get(profile.id) ?? [];
    const involvement: ApestInvolvement = engagement.manager
      ? "manager"
      : engagement.collaborator
        ? "collaborator"
        : engagement.equipier
          ? "equipier"
          : engagement.none
            ? "none"
            : "unknown";
    return {
      id: profile.id,
      fullName: profile.full_name ?? "",
      email: emailById.get(profile.id) ?? "",
      role: profile.role === "admin" ? "admin" : "student",
      isSuperAdmin: Boolean(profile.is_super_admin),
      gender: profile.gender === "homme" || profile.gender === "femme" ? profile.gender : null,
      accountStatus: profile.deactivated ? "deactivated" : profile.email_confirmed ? "active" : "pending",
      involvement,
      ministryId: profile.ministry_id,
      ministryName: profile.ministry_id ? ministryById.get(profile.ministry_id) ?? null : null,
      serviceId: profile.service_id,
      serviceName: profile.service_id ? serviceById.get(profile.service_id) ?? null : null,
      groupIds,
      groupNames: groupIds.map((id) => groupById.get(id)).filter((name): name is string => Boolean(name)),
      isMinistryLead: Boolean(profile.ministry_lead_of),
      isServiceLead: Boolean(profile.is_service_lead),
    };
  });
}

export type ApestAdminResult = {
  id: string;
  importId: string | null;
  sourceRow: number | null;
  sourceType: "imported" | "admin_manual" | "student_declared" | "ministry_school_test";
  verificationStatus: "pending" | "verified" | "rejected";
  rawName: string;
  firstName: string;
  lastName: string;
  participantEmail: string;
  scores: ApestScores;
  scoreUnit: ApestScoreUnit;
  testDate: string | null;
  dominantCodes: ApestCode[];
  secondaryCodes: ApestCode[];
  userId: string | null;
  suggestedUserIds: string[];
  matchStatus: "automatic" | "validated" | "review" | "unmatched";
  matchReason: string;
  matchConfidence: number | null;
  publicationStatus: "draft" | "published";
  createdAt: string;
  publishedAt: string | null;
};

type ResultRow = {
  id: string;
  import_id: string | null;
  source_row: number | null;
  source_type: ApestAdminResult["sourceType"];
  verification_status: ApestAdminResult["verificationStatus"];
  raw_name: string;
  participant_first_name: string;
  participant_last_name: string;
  participant_email: string;
  score_a: number;
  score_p: number;
  score_e: number;
  score_s: number;
  score_t: number;
  score_unit: ApestScoreUnit;
  test_date: string | null;
  dominant_codes: ApestCode[];
  secondary_codes: ApestCode[];
  user_id: string | null;
  suggested_user_ids: string[];
  match_status: ApestAdminResult["matchStatus"];
  match_reason: string;
  match_confidence: number | null;
  publication_status: ApestAdminResult["publicationStatus"];
  created_at: string;
  published_at: string | null;
};

export async function getApestAdminData() {
  const service = createServiceClient();
  const [{ data: rows, error }, students, { data: imports }, { data: groups }, { data: ministries }, { data: services }] = await Promise.all([
    service.from("apest_results").select("id,import_id,source_row,source_type,verification_status,raw_name,participant_first_name,participant_last_name,participant_email,score_a,score_p,score_e,score_s,score_t,score_unit,test_date,dominant_codes,secondary_codes,user_id,suggested_user_ids,match_status,match_reason,match_confidence,publication_status,created_at,published_at").order("created_at", { ascending: false }),
    getApestStudentAccounts(service),
    service.from("apest_imports").select("id,file_name,row_count,imported_count,duplicate_count,error_count,created_at").order("created_at", { ascending: false }).limit(10),
    service.from("user_lists").select("id,name,category").order("name"),
    service.from("ministries").select("id,name").order("name"),
    service.from("services").select("id,name").order("name"),
  ]);
  if (error) throw new Error(`Chargement des résultats APEST impossible : ${error.message}`);

  const results = ((rows ?? []) as ResultRow[]).map<ApestAdminResult>((row) => ({
    id: row.id,
    importId: row.import_id,
    sourceRow: row.source_row,
    sourceType: row.source_type,
    verificationStatus: row.verification_status,
    rawName: row.raw_name,
    firstName: row.participant_first_name,
    lastName: row.participant_last_name,
    participantEmail: row.participant_email,
    scores: { A: Number(row.score_a), P: Number(row.score_p), E: Number(row.score_e), S: Number(row.score_s), T: Number(row.score_t) },
    scoreUnit: row.score_unit,
    testDate: row.test_date,
    dominantCodes: row.dominant_codes,
    secondaryCodes: row.secondary_codes,
    userId: row.user_id,
    suggestedUserIds: row.suggested_user_ids,
    matchStatus: row.match_status,
    matchReason: row.match_reason,
    matchConfidence: row.match_confidence == null ? null : Number(row.match_confidence),
    publicationStatus: row.publication_status,
    createdAt: row.created_at,
    publishedAt: row.published_at,
  }));
  return {
    results,
    students,
    groups: (groups ?? []) as ApestAdminGroup[],
    ministries: (ministries ?? []) as ApestAdminDirectoryItem[],
    services: (services ?? []) as ApestAdminDirectoryItem[],
    imports: imports ?? [],
    summary: {
      imported: results.length,
      associated: results.filter((result) => result.userId).length,
      review: results.filter((result) => result.matchStatus === "review").length,
      unmatched: results.filter((result) => result.matchStatus === "unmatched").length,
      published: results.filter((result) => result.publicationStatus === "published").length,
    },
  };
}
