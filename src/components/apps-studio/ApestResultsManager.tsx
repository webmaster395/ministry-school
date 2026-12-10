"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Download, FileSpreadsheet, Link2, Pencil, Plus, RotateCcw, Save, Search, Unlink, Upload, X } from "lucide-react";
import ApestAnalyticsDashboard from "./ApestAnalyticsDashboard";
import { APEST_CODES, APEST_PROFILES, formatApestCodes, type ApestCode } from "@/lib/apest/config";
import { APEST_INVOLVEMENT_LABELS, computeApestAnalytics, EMPTY_APEST_FILTERS, filterApestResults, type ApestAdminTab, type ApestFilters } from "@/lib/apest/analytics";
import type { ApestAdminDirectoryItem, ApestAdminGroup, ApestAdminResult, ApestAdminStudent } from "@/lib/apest/admin";
import type { ApestColumnKey, ApestColumnMapping } from "@/lib/apest/import";

type ImportSummary = { id: string; file_name: string; row_count: number; imported_count: number; duplicate_count: number; error_count: number; created_at: string };
type Preview = {
  headers: string[];
  mapping: ApestColumnMapping;
  rowCount: number;
  validCount: number;
  missing: string[];
  errors: Array<{ row: number; message: string }>;
  scoreUnit: "raw" | "percentage";
  preview: Array<{ name: string; email: string; scores: Record<ApestCode, number>; testDate: string | null }>;
};

type Props = {
  results: ApestAdminResult[];
  students: ApestAdminStudent[];
  imports: ImportSummary[];
  groups: ApestAdminGroup[];
  ministries: ApestAdminDirectoryItem[];
  services: ApestAdminDirectoryItem[];
};

type ManualResultPayload = {
  firstName: string;
  lastName: string;
  email: string;
  userId: string;
  testDate: string;
  scores: Record<ApestCode, number>;
  publishNow?: boolean;
};

const columnFields: Array<{ key: ApestColumnKey; label: string; optional?: boolean }> = [
  { key: "name", label: "Nom complet", optional: true },
  { key: "firstName", label: "Prénom", optional: true },
  { key: "lastName", label: "Nom", optional: true },
  { key: "email", label: "Adresse e-mail" },
  ...APEST_CODES.map((code) => ({ key: code, label: `Score ${code}` })),
  { key: "testDate", label: "Date du test", optional: true },
];

const tabs: Array<{ id: ApestAdminTab; label: string }> = [
  { id: "all", label: "Tous les résultats" },
  { id: "associated", label: "Résultats associés" },
  { id: "unassociated", label: "Résultats non associés" },
  { id: "declared", label: "Déclarés par les étudiants" },
  { id: "ministry-tests", label: "Tests Ministry School" },
  { id: "managers", label: "Managers" },
  { id: "collaborators", label: "Collaborateurs" },
  { id: "statistics", label: "Statistiques" },
];

export default function ApestResultsManager({ results, students, imports, groups, ministries, services }: Props) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [mapping, setMapping] = useState<ApestColumnMapping>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState<ApestAdminTab>("all");
  const [filters, setFilters] = useState<ApestFilters>(EMPTY_APEST_FILTERS);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [associationResult, setAssociationResult] = useState<ApestAdminResult | null>(null);
  const [manualResult, setManualResult] = useState<ApestAdminResult | "create" | null>(null);
  const [studentQuery, setStudentQuery] = useState("");
  const [exportScope, setExportScope] = useState<"current" | "all" | "unassociated" | "statistics">("current");

  const studentById = useMemo(() => new Map(students.map((student) => [student.id, student])), [students]);
  const summary = {
    imported: results.length,
    associated: results.filter((result) => result.userId).length,
    review: results.filter((result) => result.matchStatus === "review").length,
    unmatched: results.filter((result) => result.matchStatus === "unmatched").length,
    published: results.filter((result) => result.publicationStatus === "published").length,
  };
  const shown = useMemo(() => filterApestResults(results, students, filters, tab), [results, students, filters, tab]);
  const analytics = useMemo(() => computeApestAnalytics(results, students, groups, filters, "statistics"), [results, students, groups, filters]);
  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const studentMatches = useMemo(() => {
    const normalized = studentQuery.toLocaleLowerCase("fr").trim();
    const suggested = new Set(associationResult?.suggestedUserIds ?? []);
    return students
      .filter((student) => student.accountStatus !== "deactivated")
      .filter((student) => !normalized || `${student.fullName} ${student.email} ${student.groupNames.join(" ")} ${student.serviceName ?? ""}`.toLocaleLowerCase("fr").includes(normalized))
      .sort((left, right) => Number(suggested.has(right.id)) - Number(suggested.has(left.id)) || left.fullName.localeCompare(right.fullName, "fr"))
      .slice(0, 40);
  }, [students, studentQuery, associationResult]);

  async function previewFile(nextFile: File) {
    setBusy(true);
    setMessage("");
    const body = new FormData();
    body.set("mode", "preview");
    body.set("file", nextFile);
    const response = await fetch("/api/admin/apest/import", { method: "POST", body });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) return setMessage(data.error ?? "Analyse du fichier impossible.");
    setFile(nextFile);
    setPreview(data as Preview);
    setMapping((data as Preview).mapping);
  }

  async function importFile() {
    if (!file) return;
    setBusy(true);
    setMessage("");
    const body = new FormData();
    body.set("mode", "import");
    body.set("file", file);
    body.set("mapping", JSON.stringify(mapping));
    const response = await fetch("/api/admin/apest/import", { method: "POST", body });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) return setMessage(data.error ?? "Import impossible.");
    setMessage(`${data.imported} résultat${data.imported > 1 ? "s" : ""} importé${data.imported > 1 ? "s" : ""}. ${data.duplicates} doublon${data.duplicates > 1 ? "s" : ""} détecté${data.duplicates > 1 ? "s" : ""}.`);
    setPreview(null);
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
    router.refresh();
  }

  async function mutate(action: "associate" | "dissociate" | "publish" | "unpublish" | "publishMany", resultId?: string, userId?: string) {
    setBusy(true);
    setMessage("");
    const response = await fetch("/api/admin/apest/results", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(action === "publishMany" ? { action, resultIds: [...selected] } : { action, resultId, userId }),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) return setMessage(data.error ?? "Modification impossible.");
    setAssociationResult(null);
    setStudentQuery("");
    setSelected(new Set());
    router.refresh();
  }

  async function saveManualResult(payload: ManualResultPayload) {
    setBusy(true);
    setMessage("");
    const editing = manualResult !== null && manualResult !== "create";
    const response = await fetch("/api/admin/apest/results", {
      method: editing ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(editing ? { action: "update", resultId: manualResult.id, ...payload } : payload),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) throw new Error(data.error ?? "Enregistrement impossible.");
    setManualResult(null);
    setMessage(editing
      ? `Le résultat a été modifié${data.unpublished ? " et dépublié pour validation" : ""}.`
      : `Le résultat a été ajouté${data.published ? " et publié" : " en brouillon"}.`);
    router.refresh();
  }

  async function exportData(format: "csv" | "xlsx") {
    setBusy(true);
    setMessage("");
    const response = await fetch("/api/admin/apest/export", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ format, scope: exportScope, tab, filters }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setBusy(false);
      return setMessage(data.error ?? "Export impossible.");
    }
    const blob = await response.blob();
    const disposition = response.headers.get("content-disposition") ?? "";
    const fileName = disposition.match(/filename="([^"]+)"/)?.[1] ?? `resultats-apest.${format}`;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
    setBusy(false);
  }

  const mappingReady = Boolean(mapping.email && mapping.A && mapping.P && mapping.E && mapping.S && mapping.T && (mapping.name || (mapping.firstName && mapping.lastName)));

  return <div className="space-y-7">
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5" aria-label="Indicateurs APEST">
      <Metric label="Résultats importés" value={summary.imported} />
      <Metric label="Résultats associés" value={summary.associated} />
      <Metric label="À vérifier" value={summary.review} />
      <Metric label="Sans correspondance" value={summary.unmatched} />
      <Metric label="Résultats publiés" value={summary.published} />
    </section>

    <div className="flex justify-end"><button type="button" onClick={() => setManualResult("create")} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-on-accent"><Plus size={16} /> Ajouter manuellement</button></div>

    <ImportPanel fileRef={fileRef} file={file} preview={preview} mapping={mapping} busy={busy} message={message} mappingReady={mappingReady} onFile={previewFile} onMapping={setMapping} onClose={() => setPreview(null)} onImport={importFile} />

    <section className="overflow-hidden rounded-[24px] border border-border bg-background shadow-[0_16px_50px_rgba(32,48,46,.05)]">
      <nav aria-label="Organisation des résultats" className="overflow-x-auto border-b border-border p-2"><div className="flex min-w-max gap-1">{tabs.map((item) => <button key={item.id} type="button" onClick={() => { setTab(item.id); setSelected(new Set()); setExportScope(item.id === "statistics" ? "statistics" : "current"); }} className={`rounded-full px-4 py-2.5 text-xs font-semibold transition ${tab === item.id ? "bg-foreground text-on-accent" : "text-muted hover:bg-surface hover:text-foreground"}`}>{item.label}<span className="ml-2 opacity-70">{tabCount(item.id, results, students)}</span></button>)}</div></nav>

      <div className="border-b border-border p-5 sm:p-7">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between"><div><p className="label text-[10px] text-muted">GESTION ET ANALYSE</p><h2 className="font-title mt-1 text-2xl">{tabs.find((item) => item.id === tab)?.label}</h2><p className="mt-1 text-xs text-muted">{tab === "statistics" ? "Analyse dynamique des résultats selon le périmètre sélectionné." : `${shown.length} résultat${shown.length > 1 ? "s" : ""} dans le périmètre courant.`}</p></div><div className="flex flex-wrap gap-2">{tab !== "statistics" ? <button type="button" disabled={!selected.size || busy} onClick={() => void mutate("publishMany")} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-foreground px-4 text-xs font-semibold disabled:opacity-35"><Check size={14} /> Publier la sélection</button> : null}<ExportControls scope={exportScope} setScope={setExportScope} busy={busy} onExport={exportData} /></div></div>
        <FilterPanel filters={filters} setFilters={setFilters} groups={groups} ministries={ministries} services={services} activeCount={activeFilterCount} />
      </div>

      <div>{tab === "statistics"
        ? <div className="p-5 sm:p-7"><ApestAnalyticsDashboard analytics={analytics} filters={filters} onFilter={(patch) => { setFilters((current) => ({ ...current, ...patch })); setTab("all"); setExportScope("current"); }} /></div>
        : tab === "unassociated"
          ? <UnassociatedTable results={shown} students={students} busy={busy} onAssociate={(result) => { setAssociationResult(result); setStudentQuery(""); }} onEdit={setManualResult} />
          : <ResultsTable results={shown} studentById={studentById} selected={selected} setSelected={setSelected} busy={busy} onAssociate={(result) => { setAssociationResult(result); setStudentQuery(""); }} onEdit={setManualResult} onMutate={mutate} />}</div>
    </section>

    {!!imports.length && <ImportHistory imports={imports} />}
    {associationResult ? <AssociationDialog result={associationResult} students={studentMatches} busy={busy} onClose={() => setAssociationResult(null)} query={studentQuery} setQuery={setStudentQuery} onAssociate={(studentId) => void mutate("associate", associationResult.id, studentId)} /> : null}
    {manualResult ? <ManualResultDialog result={manualResult === "create" ? null : manualResult} students={students} busy={busy} onClose={() => setManualResult(null)} onSave={saveManualResult} /> : null}
  </div>;
}

function tabCount(tab: ApestAdminTab, results: ApestAdminResult[], students: ApestAdminStudent[]) {
  if (tab === "all" || tab === "statistics") return results.length;
  if (tab === "associated") return results.filter((result) => result.userId).length;
  if (tab === "unassociated") return results.filter((result) => !result.userId).length;
  if (tab === "declared") return results.filter((result) => result.sourceType === "student_declared").length;
  if (tab === "ministry-tests") return results.filter((result) => result.sourceType === "ministry_school_test").length;
  const studentById = new Map(students.map((student) => [student.id, student]));
  return results.filter((result) => result.userId && studentById.get(result.userId)?.involvement === (tab === "managers" ? "manager" : "collaborator")).length;
}

function ImportPanel({ fileRef, file, preview, mapping, busy, message, mappingReady, onFile, onMapping, onClose, onImport }: { fileRef: React.RefObject<HTMLInputElement | null>; file: File | null; preview: Preview | null; mapping: ApestColumnMapping; busy: boolean; message: string; mappingReady: boolean; onFile: (file: File) => Promise<void>; onMapping: React.Dispatch<React.SetStateAction<ApestColumnMapping>>; onClose: () => void; onImport: () => Promise<void> }) {
  return <details className="rounded-[24px] border border-border bg-background shadow-[0_16px_50px_rgba(32,48,46,.04)]" open={Boolean(preview || message)}><summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 sm:p-7"><div><p className="label text-[10px] text-muted">IMPORTATION</p><h2 className="font-title mt-1 text-xl">Ajouter des résultats</h2><p className="mt-1 text-xs text-muted">CSV ou XLSX. Les scores d’origine sont conservés sans recalcul.</p></div><span className="grid h-10 w-10 place-items-center rounded-full border border-border"><ChevronDown size={16} /></span></summary><div className="border-t border-border p-5 sm:p-7"><label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-on-accent"><Upload size={16} /> {busy ? "Analyse en cours…" : "Choisir un fichier"}<input ref={fileRef} type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only" disabled={busy} onChange={(event) => { const next = event.target.files?.[0]; if (next) void onFile(next); }} /></label>{preview ? <div className="mt-6 space-y-5"><div className="flex items-center justify-between gap-3"><div><strong className="text-sm">{file?.name}</strong><p className="mt-1 text-xs text-muted">{preview.rowCount} lignes détectées. Scores interprétés comme {preview.scoreUnit === "percentage" ? "pourcentages explicites" : "valeurs brutes"}.</p></div><button type="button" onClick={onClose} aria-label="Fermer la prévisualisation" className="grid h-9 w-9 place-items-center rounded-full border border-border"><X size={15} /></button></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{columnFields.map((field) => <label key={field.key} className="text-xs font-medium text-muted"><span className="mb-1.5 block">{field.label}{field.optional ? " (facultatif)" : ""}</span><select value={mapping[field.key] ?? ""} onChange={(event) => onMapping((current) => ({ ...current, [field.key]: event.target.value || undefined }))} className="min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"><option value="">Non renseigné</option>{preview.headers.map((header) => <option key={header} value={header}>{header}</option>)}</select></label>)}</div><div className="overflow-x-auto rounded-2xl border border-border"><table className="w-full min-w-[720px] text-left text-xs"><thead className="bg-surface text-muted"><tr><th className="px-4 py-3">Participant</th><th className="px-4 py-3">E-mail</th>{APEST_CODES.map((code) => <th className="px-3 py-3 text-center" key={code}>{code}</th>)}</tr></thead><tbody className="divide-y divide-border-soft">{preview.preview.map((row, index) => <tr key={`${row.email}-${index}`}><td className="px-4 py-3 font-medium">{row.name}</td><td className="px-4 py-3 text-muted">{row.email}</td>{APEST_CODES.map((code) => <td className="px-3 py-3 text-center tabular-nums" key={code}>{row.scores[code]}</td>)}</tr>)}</tbody></table></div>{preview.errors.length ? <p className="rounded-xl bg-[#fff0e8] px-4 py-3 text-xs text-[#8b3519]">{preview.errors.length} ligne{preview.errors.length > 1 ? "s devront" : " devra"} être corrigée{preview.errors.length > 1 ? "s" : ""}.</p> : null}<div className="flex justify-end"><button type="button" disabled={!mappingReady || busy} onClick={() => void onImport()} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-on-accent disabled:opacity-40"><FileSpreadsheet size={16} /> Importer les lignes valides</button></div></div> : null}{message ? <p role="status" className="mt-4 rounded-xl bg-surface px-4 py-3 text-sm">{message}</p> : null}</div></details>;
}

function FilterPanel({ filters, setFilters, groups, ministries, services, activeCount }: { filters: ApestFilters; setFilters: React.Dispatch<React.SetStateAction<ApestFilters>>; groups: ApestAdminGroup[]; ministries: ApestAdminDirectoryItem[]; services: ApestAdminDirectoryItem[]; activeCount: number }) {
  const set = (key: keyof ApestFilters, value: string) => setFilters((current) => ({ ...current, [key]: value }));
  return <div className="mt-5 space-y-3"><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4"><label className="relative xl:col-span-2"><Search size={16} className="absolute left-3 top-3.5 text-muted" /><input value={filters.query} onChange={(event) => set("query", event.target.value)} placeholder="Rechercher un participant ou un compte…" className="min-h-11 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm" /></label><Select value={filters.groupId} onChange={(value) => set("groupId", value)} label="Tous les groupes" options={groups} /><Select value={filters.involvement} onChange={(value) => set("involvement", value)} label="Toutes les implications" options={Object.entries(APEST_INVOLVEMENT_LABELS).map(([id, name]) => ({ id, name }))} /></div><details><summary className="cursor-pointer text-xs font-semibold text-muted">Filtres avancés{activeCount ? ` (${activeCount})` : ""}</summary><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Select value={filters.accountStatus} onChange={(value) => set("accountStatus", value)} label="Tous les statuts de compte" options={[{ id: "active", name: "Actif" }, { id: "pending", name: "À confirmer" }, { id: "deactivated", name: "Désactivé" }]} /><Select value={filters.gender} onChange={(value) => set("gender", value)} label="Tous les genres" options={[{ id: "femme", name: "Femmes" }, { id: "homme", name: "Hommes" }, { id: "unknown", name: "Non renseigné" }]} /><Select value={filters.ministryId} onChange={(value) => set("ministryId", value)} label="Tous les ministères" options={ministries} /><Select value={filters.serviceId} onChange={(value) => set("serviceId", value)} label="Tous les services" options={services} /><Select value={filters.dominantCode} onChange={(value) => set("dominantCode", value)} label="Toutes les dominantes" options={APEST_CODES.map((code) => ({ id: code, name: APEST_PROFILES[code].label }))} /><Select value={filters.secondaryCode} onChange={(value) => set("secondaryCode", value)} label="Toutes les secondaires" options={APEST_CODES.map((code) => ({ id: code, name: APEST_PROFILES[code].label }))} /><Select value={filters.publicationStatus} onChange={(value) => set("publicationStatus", value)} label="Toutes les publications" options={[{ id: "draft", name: "Non publié" }, { id: "published", name: "Publié" }]} /><div className="grid grid-cols-2 gap-2"><label className="text-[10px] font-medium text-muted">Test depuis<input type="date" value={filters.dateFrom} onChange={(event) => set("dateFrom", event.target.value)} className="mt-1 min-h-11 w-full rounded-xl border border-border bg-surface px-2 text-xs text-foreground" /></label><label className="text-[10px] font-medium text-muted">Jusqu’au<input type="date" value={filters.dateTo} onChange={(event) => set("dateTo", event.target.value)} className="mt-1 min-h-11 w-full rounded-xl border border-border bg-surface px-2 text-xs text-foreground" /></label></div></div><p className="mt-3 text-[11px] text-muted">La date de naissance n’est pas disponible dans les profils Ministry School. Aucun filtre d’âge n’est donc appliqué.</p></details>{activeCount ? <button type="button" onClick={() => setFilters(EMPTY_APEST_FILTERS)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-foreground"><RotateCcw size={13} /> Réinitialiser les filtres</button> : null}</div>;
}

function Select({ value, onChange, label, options }: { value: string; onChange: (value: string) => void; label: string; options: Array<{ id: string; name: string }> }) { return <select value={value} onChange={(event) => onChange(event.target.value)} aria-label={label} className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm"><option value="">{label}</option>{options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}</select>; }

function ExportControls({ scope, setScope, busy, onExport }: { scope: "current" | "all" | "unassociated" | "statistics"; setScope: (scope: "current" | "all" | "unassociated" | "statistics") => void; busy: boolean; onExport: (format: "csv" | "xlsx") => Promise<void> }) { return <div className="flex flex-wrap items-center gap-2"><select value={scope} onChange={(event) => setScope(event.target.value as typeof scope)} className="min-h-10 rounded-full border border-border bg-background px-3 text-xs"><option value="current">Périmètre filtré</option><option value="all">Tous les résultats</option><option value="unassociated">Résultats non associés</option><option value="statistics">Statistiques agrégées</option></select><button type="button" disabled={busy} onClick={() => void onExport("csv")} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-semibold"><Download size={13} /> CSV</button><button type="button" disabled={busy} onClick={() => void onExport("xlsx")} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-semibold"><Download size={13} /> Excel</button></div>; }

function ResultsTable({ results, studentById, selected, setSelected, busy, onAssociate, onEdit, onMutate }: { results: ApestAdminResult[]; studentById: Map<string, ApestAdminStudent>; selected: Set<string>; setSelected: React.Dispatch<React.SetStateAction<Set<string>>>; busy: boolean; onAssociate: (result: ApestAdminResult) => void; onEdit: (result: ApestAdminResult) => void; onMutate: (action: "dissociate" | "publish" | "unpublish", resultId: string) => Promise<void> }) {
  return <div className="overflow-x-auto"><table className="w-full min-w-[1240px] text-left text-xs"><thead className="bg-surface text-[10px] uppercase tracking-[.1em] text-muted"><tr><th className="w-10 px-4 py-3"><span className="sr-only">Sélection</span></th><th className="px-3 py-3">Participant</th><th className="px-3 py-3">Compte Ministry School</th><th className="px-3 py-3">Sensibilités principales</th><th className="px-3 py-3">Correspondance</th><th className="px-3 py-3">Publication</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-border-soft">{results.map((result) => { const account = result.userId ? studentById.get(result.userId) : undefined; const eligible = Boolean(result.userId && ["automatic", "validated"].includes(result.matchStatus)); const needsVerification = result.sourceType === "student_declared" && result.verificationStatus === "pending"; return <tr key={result.id} className="align-top hover:bg-surface/40"><td className="px-4 py-4"><input type="checkbox" aria-label={`Sélectionner ${result.rawName}`} disabled={!eligible} checked={selected.has(result.id)} onChange={(event) => setSelected((current) => { const next = new Set(current); if (event.target.checked) next.add(result.id); else next.delete(result.id); return next; })} /></td><td className="px-3 py-4"><Participant result={result} /></td><td className="px-3 py-4">{account ? <Account student={account} /> : <span className="text-muted">Aucun compte</span>}</td><td className="px-3 py-4"><SensitivityList codes={result.dominantCodes} /><span className="mt-1 block text-muted">Secondaire : {formatApestCodes(result.secondaryCodes) || "Aucune"}</span></td><td className="px-3 py-4"><StatusPill result={result} /><span className="mt-1 block max-w-[190px] leading-5 text-muted">{result.matchReason}</span></td><td className="px-3 py-4"><PublicationPill published={result.publicationStatus === "published"} />{needsVerification ? <span className="mt-2 block font-semibold text-[#8a642c]">Déclaration à vérifier</span> : null}</td><td className="px-4 py-4"><div className="flex flex-wrap justify-end gap-2"><button type="button" disabled={busy} onClick={() => onEdit(result)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border px-3 font-semibold"><Pencil size={13} /> Modifier</button><button type="button" onClick={() => onAssociate(result)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border px-3 font-semibold"><Link2 size={13} /> {account ? "Réassocier" : "Associer"}</button>{account ? <button type="button" disabled={busy} onClick={() => void onMutate("dissociate", result.id)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border px-3 font-semibold"><Unlink size={13} /> Dissocier</button> : null}{eligible ? <button type="button" disabled={busy} onClick={() => void onMutate(result.publicationStatus === "published" ? "unpublish" : "publish", result.id)} className="min-h-9 rounded-full bg-foreground px-3 font-semibold text-on-accent">{result.publicationStatus === "published" ? "Dépublier" : needsVerification ? "Valider et publier" : "Publier"}</button> : null}</div></td></tr>; })}</tbody></table>{!results.length ? <EmptyResults /> : null}</div>;
}

function UnassociatedTable({ results, students, busy, onAssociate, onEdit }: { results: ApestAdminResult[]; students: ApestAdminStudent[]; busy: boolean; onAssociate: (result: ApestAdminResult) => void; onEdit: (result: ApestAdminResult) => void }) {
  const studentById = new Map(students.map((student) => [student.id, student]));
  return <div className="overflow-x-auto"><table className="w-full min-w-[1420px] text-left text-xs"><thead className="bg-surface text-[10px] uppercase tracking-[.1em] text-muted"><tr><th className="px-4 py-3">Prénom</th><th className="px-4 py-3">Nom</th><th className="px-4 py-3">E-mail du test</th>{APEST_CODES.map((code) => <th key={code} className="px-2 py-3 text-center">{code}</th>)}<th className="px-4 py-3">Correspondances potentielles</th><th className="px-4 py-3">Raison</th><th className="px-4 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-border-soft">{results.map((result) => <tr key={result.id} className="align-top hover:bg-surface/40"><td className="px-4 py-4 font-semibold">{result.firstName || "Non renseigné"}</td><td className="px-4 py-4 font-semibold">{result.lastName || result.rawName || "Non renseigné"}</td><td className="px-4 py-4 text-muted">{result.participantEmail}</td>{APEST_CODES.map((code) => <td key={code} className="px-2 py-4 text-center font-semibold tabular-nums">{result.scores[code]}{result.scoreUnit === "percentage" ? " %" : ""}</td>)}<td className="px-4 py-4">{result.suggestedUserIds.length ? <div className="space-y-2">{result.suggestedUserIds.slice(0, 3).map((id) => { const student = studentById.get(id); return student ? <div key={id}><strong className="block">{student.fullName}</strong><span className="text-muted">{student.email}</span></div> : null; })}</div> : <span className="text-muted">Aucune suggestion</span>}</td><td className="max-w-[260px] px-4 py-4 leading-5 text-muted"><StatusPill result={result} /><span className="mt-2 block">{result.matchReason}</span></td><td className="px-4 py-4"><div className="flex flex-wrap justify-end gap-2"><button type="button" disabled={busy} onClick={() => onEdit(result)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border px-3 font-semibold"><Pencil size={13} /> Modifier</button><button type="button" disabled={busy} onClick={() => onAssociate(result)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-foreground px-3 font-semibold text-on-accent"><Search size={13} /> Rechercher et associer</button></div></td></tr>)}</tbody></table>{!results.length ? <EmptyResults /> : null}</div>;
}

function Participant({ result }: { result: ApestAdminResult }) { const sources = { imported: "Import", admin_manual: "Saisie admin", student_declared: "Déclaré par l’étudiant", ministry_school_test: "Test Ministry School" }; return <><strong className="block text-sm font-semibold">{result.rawName}</strong><span className="mt-1 block text-muted">{result.participantEmail}</span><span className="mt-1 block text-[10px] font-semibold text-muted">{sources[result.sourceType]}</span>{result.testDate ? <span className="mt-1 block text-[10px] text-muted">Test du {new Intl.DateTimeFormat("fr-FR").format(new Date(result.testDate))}</span> : null}</>; }

function Account({ student }: { student: ApestAdminStudent }) { const role = student.isSuperAdmin ? "Super administrateur" : student.role === "admin" ? "Administrateur" : APEST_INVOLVEMENT_LABELS[student.involvement]; return <><strong className="block text-sm">{student.fullName}</strong><span className="mt-1 block text-muted">{student.email}</span><span className="mt-1 block text-[10px] text-muted">{role}{student.serviceName ? `, ${student.serviceName}` : ""}</span></>; }

function EmptyResults() { return <p className="p-10 text-center text-sm text-muted">Aucun résultat ne correspond aux filtres.</p>; }

function ImportHistory({ imports }: { imports: ImportSummary[] }) { return <details className="rounded-[20px] border border-border bg-background p-5"><summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">Historique des importations <ChevronDown size={16} /></summary><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[680px] text-left text-xs"><thead className="text-muted"><tr><th className="py-2">Fichier</th><th>Importé le</th><th>Lignes</th><th>Nouveaux</th><th>Doublons</th><th>Erreurs</th></tr></thead><tbody className="divide-y divide-border-soft">{imports.map((item) => <tr key={item.id}><td className="py-3 font-medium">{item.file_name}</td><td>{new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.created_at))}</td><td>{item.row_count}</td><td>{item.imported_count}</td><td>{item.duplicate_count}</td><td>{item.error_count}</td></tr>)}</tbody></table></div></details>; }

function AssociationDialog({ result, students, busy, onClose, query, setQuery, onAssociate }: { result: ApestAdminResult; students: ApestAdminStudent[]; busy: boolean; onClose: () => void; query: string; setQuery: (value: string) => void; onAssociate: (studentId: string) => void }) { return <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 p-4" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}><section role="dialog" aria-modal="true" aria-labelledby="apest-association-title" className="w-full max-w-xl rounded-[24px] bg-background p-5 shadow-2xl sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="label text-[10px] text-muted">ASSOCIATION MANUELLE</p><h2 id="apest-association-title" className="font-title mt-1 text-2xl">{result.rawName}</h2><p className="mt-1 text-sm text-muted">{result.participantEmail}</p></div><button type="button" onClick={onClose} aria-label="Fermer" className="grid h-9 w-9 place-items-center rounded-full border border-border"><X size={15} /></button></div><label className="relative mt-5 block"><Search size={16} className="absolute left-3 top-3.5 text-muted" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher par nom, e-mail, groupe ou service…" className="min-h-11 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm" /></label><div className="mt-3 max-h-[360px] divide-y divide-border-soft overflow-y-auto rounded-xl border border-border">{students.map((student) => <button key={student.id} type="button" disabled={busy} onClick={() => onAssociate(student.id)} className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-surface"><span><strong className="block text-sm">{student.fullName}</strong><small className="text-muted">{student.email}</small><small className="mt-0.5 block text-[10px] text-muted">{[student.serviceName, ...student.groupNames].filter(Boolean).join(", ") || "Aucun groupe renseigné"}</small></span>{result.suggestedUserIds.includes(student.id) ? <span className="rounded-full bg-[#fff0d5] px-2.5 py-1 text-[10px] font-semibold text-[#8a642c]">Suggestion</span> : null}</button>)}</div></section></div>; }

function ManualResultDialog({ result, students, busy, onClose, onSave }: { result: ApestAdminResult | null; students: ApestAdminStudent[]; busy: boolean; onClose: () => void; onSave: (payload: ManualResultPayload) => Promise<void> }) {
  const [query, setQuery] = useState("");
  const [userId, setUserId] = useState(result?.userId ?? "");
  const [firstName, setFirstName] = useState(result?.firstName ?? "");
  const [lastName, setLastName] = useState(result?.lastName ?? "");
  const [email, setEmail] = useState(result?.participantEmail ?? "");
  const [testDate, setTestDate] = useState(result?.testDate?.slice(0, 10) ?? "");
  const [scores, setScores] = useState<Record<ApestCode, string>>(() => Object.fromEntries(APEST_CODES.map((code) => [code, result ? String(result.scores[code]) : ""])) as Record<ApestCode, string>);
  const [publishNow, setPublishNow] = useState(false);
  const [error, setError] = useState("");
  const editing = Boolean(result);
  const candidates = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("fr");
    return students
      .filter((student) => student.accountStatus !== "deactivated")
      .filter((student) => !needle || `${student.fullName} ${student.email} ${student.groupNames.join(" ")}`.toLocaleLowerCase("fr").includes(needle))
      .slice(0, 30);
  }, [query, students]);
  const selectedStudent = students.find((student) => student.id === userId);
  const scoreMaximum = result?.scoreUnit === "percentage" ? 100 : 50;
  const ready = Boolean((editing || userId) && firstName.trim() && lastName.trim() && email.includes("@") && APEST_CODES.every((code) => scores[code] !== "" && Number(scores[code]) >= 0 && Number(scores[code]) <= scoreMaximum));

  function chooseStudent(student: ApestAdminStudent) {
    const parts = student.fullName.trim().split(/\s+/).filter(Boolean);
    setUserId(student.id);
    setFirstName(parts[0] ?? "");
    setLastName(parts.slice(1).join(" "));
    setEmail(student.email);
    setQuery("");
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setError("");
    try {
      await onSave({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        userId,
        testDate,
        scores: Object.fromEntries(APEST_CODES.map((code) => [code, Number(scores[code])])) as Record<ApestCode, number>,
        publishNow: editing ? undefined : publishNow,
      });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Enregistrement impossible.");
    }
  }

  const scoreHeading = result?.scoreUnit === "percentage" ? "Scores APEST en pourcentage" : "Scores APEST sur 50";
  return <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 p-4 sm:p-8" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}><section role="dialog" aria-modal="true" aria-labelledby="apest-manual-title" className="mx-auto w-full max-w-3xl rounded-[24px] bg-background p-5 shadow-2xl sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="label text-[10px] text-muted">{editing ? "CORRECTION ADMINISTRATIVE" : "SAISIE MANUELLE"}</p><h2 id="apest-manual-title" className="font-title mt-1 text-2xl">{editing ? "Modifier le résultat APEST" : "Ajouter un résultat APEST"}</h2><p className="mt-1 text-sm text-muted">{editing && result?.scoreUnit === "percentage" ? "Ce résultat conserve son unité d’origine en pourcentage." : "Les nouveaux résultats sont exprimés sur 50."} Une modification dépublie le résultat afin qu’il soit validé à nouveau.</p></div><button type="button" onClick={onClose} aria-label="Fermer" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border"><X size={15} /></button></div><form className="mt-6 space-y-6" onSubmit={(event) => void submit(event)}>{!editing ? <section><label className="text-xs font-semibold">Compte Ministry School</label>{selectedStudent ? <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3"><span><strong className="block text-sm">{selectedStudent.fullName}</strong><small className="text-muted">{selectedStudent.email}</small></span><button type="button" onClick={() => setUserId("")} className="text-xs font-semibold underline underline-offset-4">Changer</button></div> : <><label className="relative mt-2 block"><Search size={16} className="absolute left-3 top-3.5 text-muted" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un étudiant par nom ou e-mail" className="min-h-11 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm" /></label><div className="mt-2 max-h-52 divide-y divide-border-soft overflow-y-auto rounded-xl border border-border">{candidates.map((student) => <button key={student.id} type="button" onClick={() => chooseStudent(student)} className="block w-full px-4 py-3 text-left hover:bg-surface"><strong className="block text-sm">{student.fullName}</strong><small className="text-muted">{student.email}</small></button>)}</div></>}</section> : selectedStudent ? <p className="rounded-xl bg-surface px-4 py-3 text-sm"><strong>{selectedStudent.fullName}</strong><span className="ml-2 text-muted">{selectedStudent.email}</span></p> : null}<div className="grid gap-4 sm:grid-cols-2"><ManualField label="Prénom"><input value={firstName} onChange={(event) => setFirstName(event.target.value)} required className="min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm" /></ManualField><ManualField label="Nom"><input value={lastName} onChange={(event) => setLastName(event.target.value)} required className="min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm" /></ManualField><ManualField label="Adresse e-mail utilisée pour le test"><input value={email} onChange={(event) => setEmail(event.target.value)} required type="email" className="min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm" /></ManualField><ManualField label="Date du test"><input value={testDate} onChange={(event) => setTestDate(event.target.value)} type="date" className="min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm" /></ManualField></div><section><h3 className="text-sm font-semibold">{scoreHeading}</h3><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">{APEST_CODES.map((code) => <label key={code} className="rounded-2xl border border-border p-3" style={{ borderTopColor: APEST_PROFILES[code].color, borderTopWidth: 4 }}><span className="block text-[10px] font-semibold text-muted">{APEST_PROFILES[code].shortLabel}</span><input aria-label={`Score ${code}`} value={scores[code]} onChange={(event) => setScores((current) => ({ ...current, [code]: event.target.value }))} type="number" min="0" max={scoreMaximum} step="0.01" required className="mt-2 min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-center text-lg font-semibold tabular-nums" /></label>)}</div></section>{!editing ? <label className="flex items-start gap-3 rounded-xl border border-border p-4"><input type="checkbox" checked={publishNow} onChange={(event) => setPublishNow(event.target.checked)} className="mt-1" /><span><strong className="block text-sm">Publier immédiatement dans « Qui je suis »</strong><small className="mt-1 block text-muted">Laisse cette option décochée pour vérifier le résultat avant publication.</small></span></label> : null}{error ? <p role="alert" className="rounded-xl bg-[#fff0e8] px-4 py-3 text-sm text-[#8b3519]">{error}</p> : null}<div className="flex flex-wrap justify-end gap-2"><button type="button" onClick={onClose} className="min-h-11 rounded-full border border-border px-5 text-sm font-semibold">Annuler</button><button type="submit" disabled={!ready || busy} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-on-accent disabled:opacity-40"><Save size={16} /> {busy ? "Enregistrement…" : editing ? "Enregistrer les modifications" : "Ajouter le résultat"}</button></div></form></section></div>;
}

function ManualField({ label, children }: { label: string; children: React.ReactNode }) { return <label className="text-xs font-medium text-muted"><span className="mb-1.5 block">{label}</span>{children}</label>; }

function Metric({ label, value }: { label: string; value: number }) { return <div className="rounded-2xl border border-border bg-background p-4"><strong className="font-title text-3xl tabular-nums">{value}</strong><span className="mt-1 block text-xs text-muted">{label}</span></div>; }

function SensitivityList({ codes }: { codes: ApestCode[] }) { return <span className="flex flex-wrap gap-1.5">{codes.map((code) => <span key={code} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold" style={{ backgroundColor: `${APEST_PROFILES[code].color}55`, color: "#27302f" }}><Image src={APEST_PROFILES[code].icon} width={16} height={16} alt="" />{APEST_PROFILES[code].shortLabel}</span>)}</span>; }

function StatusPill({ result }: { result: ApestAdminResult }) { const labels = { automatic: "Associé automatiquement", validated: "Association validée", review: "À vérifier", unmatched: "Sans correspondance" }; const tone = result.matchStatus === "automatic" || result.matchStatus === "validated" ? "bg-[#dceee5] text-[#28634f]" : result.matchStatus === "review" ? "bg-[#fff0d5] text-[#8a642c]" : "bg-[#f7e5e1] text-[#8b3519]"; return <span className={`inline-flex rounded-full px-2.5 py-1 font-medium ${tone}`}>{labels[result.matchStatus]}</span>; }

function PublicationPill({ published }: { published: boolean }) { return <span className={`inline-flex rounded-full px-2.5 py-1 font-medium ${published ? "bg-[#dceee5] text-[#28634f]" : "bg-surface text-muted"}`}>{published ? "Publié" : "Non publié"}</span>; }
