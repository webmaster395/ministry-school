"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { APEST_PRIVACY_MINIMUM, type ApestFilters, type computeApestAnalytics } from "@/lib/apest/analytics";
import { APEST_CODES, APEST_PROFILES, formatApestCodes, type ApestCode } from "@/lib/apest/config";

type Analytics = ReturnType<typeof computeApestAnalytics>;

export default function ApestAnalyticsDashboard({ analytics, filters, onFilter }: { analytics: Analytics; filters: ApestFilters; onFilter: (patch: Partial<ApestFilters>) => void }) {
  const [comparisonIds, setComparisonIds] = useState<[string, string]>(["managers", "all"]);
  const comparisonOptions = analytics.comparisons.filter((population) => population.size >= APEST_PRIVACY_MINIMUM);
  const first = comparisonOptions.find((population) => population.id === comparisonIds[0]) ?? comparisonOptions[0];
  const second = comparisonOptions.find((population) => population.id === comparisonIds[1]) ?? comparisonOptions[1] ?? comparisonOptions[0];
  const filterSummary = useMemo(() => {
    const active = Object.entries(filters).filter(([, value]) => value).length;
    return active ? `${active} filtre${active > 1 ? "s" : ""} actif${active > 1 ? "s" : ""}` : "Tous les résultats";
  }, [filters]);

  return <div className="space-y-6">
    <div className="flex flex-col gap-2 rounded-2xl bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div><strong className="text-sm">Périmètre analysé</strong><p className="mt-1 text-xs text-muted">{filterSummary}. Les résultats non associés sont inclus dans les statistiques APEST, mais exclus des analyses démographiques.</p></div>
      <span className="font-title text-2xl tabular-nums">{analytics.total} personne{analytics.total > 1 ? "s" : ""}</span>
    </div>

    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5" aria-label="Indicateurs généraux">
      <Kpi label="Participants" value={analytics.total} />
      <Kpi label="Résultats associés" value={analytics.associated} />
      <Kpi label="Non associés" value={analytics.unassociated} />
      <Kpi label="Résultats publiés" value={analytics.published} />
      <Kpi label="Participation des étudiants" value={analytics.participationRate == null ? "Non disponible" : `${analytics.participationRate} %`} detail={`${analytics.participatingStudents} étudiants participants sur ${analytics.eligibleStudents} étudiants dans le périmètre`} />
    </section>

    <div className="grid gap-6 xl:grid-cols-2">
      <Panel title="Sensibilités dominantes" subtitle="Les profils ex æquo figurent dans chaque sensibilité concernée.">
        <DistributionChart rows={analytics.dominant} onSelect={(code) => onFilter({ dominantCode: code })} active={filters.dominantCode} />
      </Panel>
      <Panel title="Sensibilités secondaires" subtitle="Répartition sur l’effectif analysé.">
        <DistributionChart rows={analytics.secondary} onSelect={(code) => onFilter({ secondaryCode: code })} active={filters.secondaryCode} />
      </Panel>
    </div>

    <div className="grid gap-6 xl:grid-cols-[1.05fr_.95fr]">
      <Panel title="Scores moyens" subtitle={analytics.scoreUnit === "mixed" ? "Les unités sont hétérogènes. Les moyennes ne sont pas agrégées." : analytics.scoreUnit === "percentage" ? "Scores moyens en pourcentage." : "Scores moyens dans l’unité d’origine."}>
        {analytics.scoreUnit === "mixed" ? <Unavailable /> : <AverageChart averages={analytics.averages} />}
      </Panel>
      <Panel title="Lecture d’ensemble" subtitle="Représentation et égalités dans le périmètre courant.">
        <dl className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
          <SummaryLine label="Les plus représentées" value={formatApestCodes(analytics.mostRepresented) || "Aucune donnée"} />
          <SummaryLine label="Les moins représentées" value={formatApestCodes(analytics.leastRepresented) || "Aucune donnée"} />
          <SummaryLine label="Dominantes ex æquo" value={`${analytics.tieCount} personne${analytics.tieCount > 1 ? "s" : ""} (${analytics.tiePercentage} %)`} />
        </dl>
      </Panel>
    </div>

    <Panel title="Matrice des combinaisons" subtitle="Les lignes représentent la dominante et les colonnes la sensibilité secondaire. Cliquez sur une case pour afficher les personnes concernées.">
      <CombinationMatrix analytics={analytics} onFilter={onFilter} />
      {analytics.combinations.some((combination) => combination.dominant.length > 1 || combination.secondary.length > 1) ? <div className="mt-5 border-t border-border pt-4"><p className="mb-3 text-[10px] font-semibold uppercase tracking-[.12em] text-muted">Profils comportant des ex æquo</p><div className="flex flex-wrap gap-2">{analytics.combinations.filter((combination) => combination.dominant.length > 1 || combination.secondary.length > 1).slice(0, 6).map((combination) => <button key={combination.key} type="button" onClick={() => onFilter({ dominantCode: combination.dominant.length === 1 ? combination.dominant[0] : "", secondaryCode: combination.secondary.length === 1 ? combination.secondary[0] : "" })} className="rounded-full border border-border px-3 py-2 text-xs"><strong>{combination.count}</strong> {formatApestCodes(combination.dominant)} puis {formatApestCodes(combination.secondary) || "aucune"}</button>)}</div></div> : null}
    </Panel>

    <div className="grid gap-6 xl:grid-cols-2">
      <Panel title="Répartition par genre" subtitle={`Les ventilations sont masquées sous ${APEST_PRIVACY_MINIMUM} personnes.`}>
        <div className="space-y-5">{analytics.demographics.map((row) => <DemographicBar key={row.gender} row={row} onSelect={(code) => onFilter({ gender: row.gender, dominantCode: code })} />)}</div>
      </Panel>
      <Panel title="Participation par groupe" subtitle={`Un même étudiant peut appartenir à plusieurs groupes. Il n’est compté qu’une fois dans chaque groupe. Les taux sous ${APEST_PRIVACY_MINIMUM} personnes sont masqués.`}>
        <div className="space-y-4">{analytics.groupParticipation.slice(0, 12).map((group) => <button key={group.id} type="button" onClick={() => onFilter({ groupId: group.id })} className="block w-full text-left"><div className="mb-1.5 flex items-center justify-between gap-3 text-xs"><span className="font-semibold">{group.name}</span><span className="text-muted">{group.eligible < APEST_PRIVACY_MINIMUM ? "Effectif insuffisant" : `${group.participants}/${group.eligible} (${group.rate} %)`}</span></div><div className="h-2 overflow-hidden rounded-full bg-surface"><span className="block h-full rounded-full bg-foreground transition-all" style={{ width: group.eligible < APEST_PRIVACY_MINIMUM ? "0%" : `${group.rate ?? 0}%` }} /></div></button>)}{!analytics.groupParticipation.length ? <Unavailable /> : null}</div>
      </Panel>
    </div>

    <Panel title="Comparer les populations" subtitle={`Les populations de moins de ${APEST_PRIVACY_MINIMUM} personnes ne sont pas affichées.`}>
      {comparisonOptions.length >= 2 ? <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2"><ComparisonSelect value={first?.id ?? ""} options={comparisonOptions} onChange={(value) => setComparisonIds([value, comparisonIds[1]])} /><ComparisonSelect value={second?.id ?? ""} options={comparisonOptions} onChange={(value) => setComparisonIds([comparisonIds[0], value])} /></div>
        {first && second ? <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
          <ComparativeBars first={first} second={second} onSelect={(code) => onFilter({ dominantCode: code })} />
          <RadarChart first={first} second={second} />
        </div> : null}
      </div> : <Unavailable label="Au moins deux populations de cinq personnes sont nécessaires pour établir une comparaison." />}
    </Panel>

    <p className="text-xs leading-5 text-muted">Ces résultats décrivent des sensibilités ministérielles. Ils ne mesurent pas la maturité spirituelle et ne constituent pas un critère automatique de sélection des responsables.</p>
  </div>;
}

function Kpi({ label, value, detail }: { label: string; value: number | string; detail?: string }) {
  return <div className="rounded-2xl border border-border bg-background p-4"><strong className="font-title text-3xl tabular-nums">{value}</strong><span className="mt-1 block text-xs font-medium">{label}</span>{detail ? <small className="mt-2 block text-[10px] leading-4 text-muted">{detail}</small> : null}</div>;
}

function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return <section className="rounded-[24px] border border-border bg-background p-5 shadow-[0_16px_50px_rgba(32,48,46,.04)] sm:p-6"><div className="mb-5"><h3 className="font-title text-xl">{title}</h3>{subtitle ? <p className="mt-1 text-xs leading-5 text-muted">{subtitle}</p> : null}</div>{children}</section>;
}

function DistributionChart({ rows, onSelect, active }: { rows: Analytics["dominant"]; onSelect: (code: ApestCode) => void; active: string }) {
  const maximum = Math.max(1, ...rows.map((row) => row.count));
  return <div className="space-y-3">{rows.map((row) => <button key={row.code} type="button" onClick={() => onSelect(row.code)} className={`grid w-full grid-cols-[150px_1fr_66px] items-center gap-3 rounded-xl px-2 py-1.5 text-left transition hover:bg-surface ${active === row.code ? "bg-surface ring-1 ring-foreground/15" : ""}`}><span className="flex items-center gap-2 text-xs font-semibold"><Image src={APEST_PROFILES[row.code].icon} width={22} height={22} alt="" />{APEST_PROFILES[row.code].shortLabel}</span><span className="h-3 overflow-hidden rounded-full bg-surface"><span className="block h-full rounded-full" style={{ width: `${(row.count / maximum) * 100}%`, backgroundColor: APEST_PROFILES[row.code].color }} /></span><span className="text-right text-xs tabular-nums"><strong>{row.count}</strong> <span className="text-muted">{row.percentage} %</span></span></button>)}</div>;
}

function AverageChart({ averages }: { averages: Analytics["averages"] }) {
  const maximum = Math.max(1, ...APEST_CODES.map((code) => averages[code] ?? 0));
  return <div className="space-y-3">{APEST_CODES.map((code) => <div key={code} className="grid grid-cols-[140px_1fr_54px] items-center gap-3"><span className="text-xs font-semibold">{APEST_PROFILES[code].shortLabel}</span><span className="h-3 overflow-hidden rounded-full bg-surface"><span className="block h-full rounded-full" style={{ width: `${((averages[code] ?? 0) / maximum) * 100}%`, backgroundColor: APEST_PROFILES[code].color }} /></span><strong className="text-right text-xs tabular-nums">{averages[code] ?? "—"}</strong></div>)}</div>;
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return <div className="border-b border-border-soft pb-3 last:border-0 last:pb-0"><dt className="text-[10px] uppercase tracking-[.12em] text-muted">{label}</dt><dd className="mt-1 text-sm font-semibold capitalize">{value}</dd></div>;
}

function CombinationMatrix({ analytics, onFilter }: { analytics: Analytics; onFilter: (patch: Partial<ApestFilters>) => void }) {
  const counts = new Map<string, number>();
  for (const result of analytics.filtered) {
    if (result.dominantCodes.length !== 1 || result.secondaryCodes.length !== 1) continue;
    const key = `${result.dominantCodes[0]}|${result.secondaryCodes[0]}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const maximum = Math.max(1, ...counts.values());
  return <div className="overflow-x-auto"><div className="grid min-w-[560px] grid-cols-[120px_repeat(5,minmax(70px,1fr))] gap-1"><span /><span className="col-span-5 pb-2 text-center text-[10px] font-semibold uppercase tracking-[.12em] text-muted">Sensibilité secondaire</span><span className="flex items-center text-[10px] font-semibold uppercase tracking-[.12em] text-muted">Dominante</span>{APEST_CODES.map((code) => <span key={code} className="flex items-center justify-center gap-1 py-2 text-xs font-semibold"><Image src={APEST_PROFILES[code].icon} width={18} height={18} alt="" />{code}</span>)}{APEST_CODES.map((dominant) => <div key={dominant} className="contents"><span className="flex items-center gap-2 rounded-xl px-2 text-xs font-semibold" style={{ backgroundColor: `${APEST_PROFILES[dominant].color}35` }}><Image src={APEST_PROFILES[dominant].icon} width={20} height={20} alt="" />{APEST_PROFILES[dominant].shortLabel}</span>{APEST_CODES.map((secondary) => { const count = counts.get(`${dominant}|${secondary}`) ?? 0; return <button key={secondary} type="button" disabled={!count} onClick={() => onFilter({ dominantCode: dominant, secondaryCode: secondary })} className="grid min-h-14 place-items-center rounded-xl border border-border text-sm font-semibold tabular-nums transition enabled:hover:-translate-y-0.5 enabled:hover:shadow-sm disabled:text-muted" style={{ backgroundColor: count ? `${APEST_PROFILES[dominant].color}${Math.round(35 + (count / maximum) * 90).toString(16).padStart(2, "0")}` : undefined }}>{count || "—"}</button>; })}</div>)}</div></div>;
}

function DemographicBar({ row, onSelect }: { row: Analytics["demographics"][number]; onSelect: (code: ApestCode) => void }) {
  const label = row.gender === "femme" ? "Femmes" : row.gender === "homme" ? "Hommes" : "Non renseigné";
  if (row.count < APEST_PRIVACY_MINIMUM) return <div className="rounded-xl bg-surface px-4 py-3"><div className="flex justify-between gap-3 text-xs"><strong>{label}</strong><span className="text-muted">Effectif insuffisant</span></div></div>;
  const totalSegments = Math.max(1, APEST_CODES.reduce((sum, code) => sum + row.dominant[code], 0));
  return <div><div className="mb-2 flex items-center justify-between text-xs"><strong>{label}</strong><span className="text-muted">{row.count} personnes</span></div><div className="flex h-7 overflow-hidden rounded-full bg-surface">{APEST_CODES.map((code) => row.dominant[code] ? <button key={code} type="button" title={`${APEST_PROFILES[code].label} : ${row.dominant[code]}`} onClick={() => onSelect(code)} style={{ width: `${(row.dominant[code] / totalSegments) * 100}%`, backgroundColor: APEST_PROFILES[code].color }}><span className="sr-only">Filtrer sur {APEST_PROFILES[code].label}</span></button> : null)}</div></div>;
}

function ComparisonSelect({ value, options, onChange }: { value: string; options: Analytics["comparisons"]; onChange: (value: string) => void }) {
  return <label className="text-xs font-medium text-muted">Population comparée<select value={value} onChange={(event) => onChange(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground">{options.map((option) => <option key={option.id} value={option.id}>{option.name} ({option.size})</option>)}</select></label>;
}

function ComparativeBars({ first, second, onSelect }: { first: Analytics["comparisons"][number]; second: Analytics["comparisons"][number]; onSelect: (code: ApestCode) => void }) {
  const maximum = Math.max(1, ...APEST_CODES.flatMap((code) => [first.dominant[code], second.dominant[code]]));
  return <div className="space-y-4">{APEST_CODES.map((code) => <button key={code} type="button" onClick={() => onSelect(code)} className="grid w-full grid-cols-[110px_1fr] items-center gap-3 text-left"><span className="text-xs font-semibold">{APEST_PROFILES[code].shortLabel}</span><span className="space-y-1"><span className="flex items-center gap-2"><i className="block h-2.5 rounded-full not-italic" style={{ width: `${(first.dominant[code] / maximum) * 100}%`, backgroundColor: APEST_PROFILES[code].color }} /><small className="tabular-nums">{first.dominant[code]}</small></span><span className="flex items-center gap-2"><i className="block h-2.5 rounded-full bg-foreground/25 not-italic" style={{ width: `${(second.dominant[code] / maximum) * 100}%` }} /><small className="tabular-nums">{second.dominant[code]}</small></span></span></button>)}</div>;
}

function RadarChart({ first, second }: { first: Analytics["comparisons"][number]; second: Analytics["comparisons"][number] }) {
  if (first.scoreUnit === "mixed" || second.scoreUnit === "mixed" || first.scoreUnit !== second.scoreUnit) return <Unavailable label="Les scores moyens ne peuvent pas être comparés lorsque les unités diffèrent." />;
  const values = APEST_CODES.flatMap((code) => [first.averages[code] ?? 0, second.averages[code] ?? 0]);
  const maximum = Math.max(1, ...values);
  const point = (index: number, value: number) => {
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / APEST_CODES.length;
    const radius = 92 * (value / maximum);
    return `${130 + Math.cos(angle) * radius},${120 + Math.sin(angle) * radius}`;
  };
  const axisPoint = (index: number, radius = 100) => {
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / APEST_CODES.length;
    return { x: 130 + Math.cos(angle) * radius, y: 120 + Math.sin(angle) * radius };
  };
  return <div><svg viewBox="0 0 260 250" role="img" aria-label={`Comparaison radar entre ${first.name} et ${second.name}`} className="mx-auto w-full max-w-[360px]">{[25, 50, 75, 100].map((radius) => <polygon key={radius} points={APEST_CODES.map((_, index) => { const p = axisPoint(index, radius); return `${p.x},${p.y}`; }).join(" ")} fill="none" stroke="#d9ddda" strokeWidth="1" />)}{APEST_CODES.map((code, index) => { const p = axisPoint(index); const label = axisPoint(index, 116); return <g key={code}><line x1="130" y1="120" x2={p.x} y2={p.y} stroke="#e5e8e6" /><text x={label.x} y={label.y} textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="700">{code}</text></g>; })}<polygon points={APEST_CODES.map((code, index) => point(index, first.averages[code] ?? 0)).join(" ")} fill="rgba(89,201,202,.28)" stroke="#2c8e90" strokeWidth="2" /><polygon points={APEST_CODES.map((code, index) => point(index, second.averages[code] ?? 0)).join(" ")} fill="rgba(39,48,47,.12)" stroke="#27302f" strokeWidth="2" strokeDasharray="5 4" /></svg><div className="mt-2 flex flex-wrap justify-center gap-4 text-[11px]"><span><i className="mr-1.5 inline-block h-2 w-5 rounded bg-[#59c9ca]" />{first.name}</span><span><i className="mr-1.5 inline-block h-2 w-5 rounded bg-foreground/40" />{second.name}</span></div></div>;
}

function Unavailable({ label = "Aucune donnée disponible pour ce périmètre." }: { label?: string }) {
  return <p className="rounded-xl bg-surface px-4 py-5 text-center text-xs text-muted">{label}</p>;
}
