"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BookOpenText, Compass, HeartHandshake, Lightbulb, Sprout } from "lucide-react";
import {
  APEST_CODES,
  APEST_PROFILES,
  formatApestCodes,
  type ApestCode,
  type ApestScoreUnit,
} from "@/lib/apest/config";
import {
  APEST_REPORT_PROFILES,
  getApestCombination,
  type ApestCombination,
} from "@/lib/apest/report-content";
import {
  FIVEQ_PROFILE_TRANSLATIONS,
  FIVEQ_SOURCE_LABEL,
  getFiveQCombinationTranslation,
  getFiveQOriginalCombination,
  getFiveQOriginalProfile,
} from "@/lib/apest/fiveq-content";
import type { StudentApestResult } from "@/lib/apest/student";
import styles from "./result.module.css";

type Props = { result: StudentApestResult; backHref?: string; preview?: boolean };

const REPORT_TABS = [
  { id: "results", label: "Mes résultats" },
  { id: "profile", label: "Mon profil" },
  { id: "combination", label: "Ma combinaison" },
  { id: "imbalances", label: "Mes déséquilibres" },
  { id: "development", label: "Mon développement" },
] as const;

type ReportTab = (typeof REPORT_TABS)[number]["id"];

export default function ApestResultExperience({ result, backHref = "/etudiant/identite", preview = false }: Props) {
  const [activeTab, setActiveTab] = useState<ReportTab>("results");
  const dominantCodes = result.dominantCodes.length ? result.dominantCodes : ["A" as const];
  const secondaryCodes = result.secondaryCodes;
  const dominantCode = dominantCodes[0];
  const secondaryCode = secondaryCodes[0] ?? APEST_CODES.find((code) => code !== dominantCode) ?? "T";
  const combination = dominantCodes.length === 1 && secondaryCodes.length === 1
    ? getApestCombination(dominantCode, secondaryCode)
    : null;
  const orderedScores = APEST_CODES.map((code) => ({ code, score: Number(result.scores[code]) }))
    .sort((left, right) => right.score - left.score || APEST_CODES.indexOf(left.code) - APEST_CODES.indexOf(right.code));

  return <main className={styles.page}>
    <header className={styles.siteHeader}>
      <Link href={backHref}>Retour à Qui je suis</Link>
      <span>{preview ? "Prototype de restitution" : "Ministry School"}</span>
    </header>

    <section className={styles.intro} aria-labelledby="report-title">
      <p className={styles.eyebrow}>Mon profil APEST</p>
      <h1 id="report-title">{combination?.headline ?? `${result.firstName}, découvre la complémentarité de tes sensibilités.`}</h1>
      <p>{combination?.summary ?? "Plusieurs sensibilités arrivent au même niveau. Elles sont présentées sans leur imposer une hiérarchie artificielle."}</p>
    </section>

    <ReportTabs activeTab={activeTab} onChange={setActiveTab} />

    <div className={styles.tabPanel} id="report-panel-results" role="tabpanel" aria-labelledby="report-tab-results" hidden={activeTab !== "results"} tabIndex={0}>
      <section className={styles.leadingProfiles} aria-label="Mes deux sensibilités principales">
        <LeadingProfileCard
          code={dominantCode}
          label={dominantCodes.length > 1 ? "Sensibilités dominantes ex æquo" : "Sensibilité dominante"}
          score={result.scores[dominantCode]}
          unit={result.scoreUnit}
        />
        <LeadingProfileCard
          code={secondaryCode}
          label={secondaryCodes.length > 1 ? "Sensibilités secondaires ex æquo" : "Sensibilité secondaire"}
          score={result.scores[secondaryCode]}
          unit={result.scoreUnit}
          secondary
        />
      </section>

      <section className={styles.profileOpening} aria-labelledby="profile-heading">
        <SectionHeading eyebrow="Mon profil APEST" title={combination?.name ?? "Un profil aux sensibilités ex æquo"} id="profile-heading" />
        <div className={styles.profileOpeningGrid}>
          <div className={styles.profileOpeningCopy}>
            {(combination?.description ?? [
              `Tes sensibilités ${formatApestCodes(dominantCodes)} partagent le score le plus élevé. Chacune apporte une lecture importante de ta manière de contribuer.`,
              "Cette égalité n’est pas résolue arbitrairement. Elle t’invite à observer ce qui se manifeste selon les contextes, les responsabilités et les saisons.",
            ]).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <aside className={styles.signaturePanel}>
            <span>Ta signature</span>
            <strong>{formatApestCodes(dominantCodes)}</strong>
            <i>avec</i>
            <strong>{formatApestCodes(secondaryCodes)}</strong>
            <p>Les résultats décrivent des sensibilités ministérielles, pas une identité figée ni une fonction automatique.</p>
          </aside>
        </div>
      </section>

      <section className={styles.resultsSection} aria-labelledby="scores-heading">
        <SectionHeading eyebrow="Mes cinq sensibilités ministérielles" title="Une lecture d’ensemble, sans recalcul" id="scores-heading" />
        <div className={styles.resultsGrid}>
          <div className={styles.scoreList} aria-label={result.scoreUnit === "raw" ? "Scores APEST sur 50" : "Scores APEST en pourcentage"}>
            {orderedScores.map(({ code, score }) => <ScoreRow
              code={code}
              key={code}
              score={score}
              unit={result.scoreUnit}
              rank={dominantCodes.includes(code) ? "dominante" : secondaryCodes.includes(code) ? "secondaire" : undefined}
            />)}
          </div>
          <ScoreSignature scores={APEST_CODES.map((code) => ({ code, score: Number(result.scores[code]) }))} unit={result.scoreUnit} />
        </div>
      </section>
    </div>

    <div className={styles.tabPanel} id="report-panel-profile" role="tabpanel" aria-labelledby="report-tab-profile" hidden={activeTab !== "profile"} tabIndex={0}>
      <ProfilePortrait code={dominantCode} rank="dominante" score={result.scores[dominantCode]} unit={result.scoreUnit} />
      <JesusSection dominant={dominantCode} secondary={secondaryCode} />
    </div>

    <div className={styles.tabPanel} id="report-panel-combination" role="tabpanel" aria-labelledby="report-tab-combination" hidden={activeTab !== "combination"} tabIndex={0}>
      <ProfilePortrait code={secondaryCode} rank="secondaire" score={result.scores[secondaryCode]} unit={result.scoreUnit} secondary />
      <CombinationSection combination={combination} dominant={dominantCode} secondary={secondaryCode} />
    </div>

    <div className={styles.tabPanel} id="report-panel-imbalances" role="tabpanel" aria-labelledby="report-tab-imbalances" hidden={activeTab !== "imbalances"} tabIndex={0}>
      <ProfileImbalances code={dominantCode} rank="dominante" score={result.scores[dominantCode]} unit={result.scoreUnit} />
      <ProfileImbalances code={secondaryCode} rank="secondaire" score={result.scores[secondaryCode]} unit={result.scoreUnit} secondary />
    </div>

    <div className={styles.tabPanel} id="report-panel-development" role="tabpanel" aria-labelledby="report-tab-development" hidden={activeTab !== "development"} tabIndex={0}>
      <GrowthSection dominant={dominantCode} secondary={secondaryCode} combination={combination} />
      <ReportFooter backHref={backHref} />
    </div>
  </main>;
}

function ReportTabs({ activeTab, onChange }: { activeTab: ReportTab; onChange: (tab: ReportTab) => void }) {
  function moveFocus(current: number, direction: -1 | 1) {
    const next = (current + direction + REPORT_TABS.length) % REPORT_TABS.length;
    document.getElementById(`report-tab-${REPORT_TABS[next].id}`)?.focus();
  }

  return <nav className={styles.tabBar} aria-label="Sections de la restitution APEST">
    <div role="tablist" aria-label="Restitution APEST">
      {REPORT_TABS.map((tab, index) => <button
        className={`${styles.tabButton} ${activeTab === tab.id ? styles.tabButtonActive : ""}`}
        id={`report-tab-${tab.id}`}
        key={tab.id}
        type="button"
        role="tab"
        aria-controls={`report-panel-${tab.id}`}
        aria-selected={activeTab === tab.id}
        tabIndex={activeTab === tab.id ? 0 : -1}
        onClick={() => onChange(tab.id)}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") { event.preventDefault(); moveFocus(index, -1); }
          if (event.key === "ArrowRight") { event.preventDefault(); moveFocus(index, 1); }
          if (event.key === "Home") { event.preventDefault(); document.getElementById("report-tab-results")?.focus(); }
          if (event.key === "End") { event.preventDefault(); document.getElementById("report-tab-development")?.focus(); }
        }}
      >{tab.label}</button>)}
    </div>
  </nav>;
}

function LeadingProfileCard({ code, label, score, unit, secondary = false }: { code: ApestCode; label: string; score: number; unit: ApestScoreUnit; secondary?: boolean }) {
  const profile = APEST_PROFILES[code];
  return <article className={`${styles.leadingCard} ${secondary ? styles.leadingCardSecondary : ""}`} style={{ "--profile": profile.color, "--ink": profile.ink } as React.CSSProperties}>
    <div className={styles.leadingArtwork}>
      <Image src={profile.resultArtwork} alt={profile.label} fill priority sizes="(max-width: 720px) 40vw, 220px" />
    </div>
    <div className={styles.leadingCopy}>
      <span>{label}</span>
      <h2>{profile.shortLabel}</h2>
      <strong>{formatScore(score, unit)}</strong>
      <p>{profile.subtitle}</p>
    </div>
  </article>;
}

function ScoreRow({ code, score, unit, rank }: { code: ApestCode; score: number; unit: ApestScoreUnit; rank?: "dominante" | "secondaire" }) {
  const profile = APEST_PROFILES[code];
  return <div className={`${styles.scoreRow} ${rank ? styles.scoreRowLeading : ""}`}>
    <div className={styles.scoreMeta}>
      <span className={styles.scoreSwatch} style={{ backgroundColor: profile.color }} />
      <div><strong>{profile.label}</strong>{rank ? <small>{rank}</small> : null}</div>
      <b>{formatScore(score, unit)}</b>
    </div>
    <div className={styles.scoreTrack} aria-hidden="true"><span style={{ width: `${scoreWidth(score, unit)}%`, backgroundColor: profile.color }} /></div>
  </div>;
}

function ScoreSignature({ scores, unit }: { scores: Array<{ code: ApestCode; score: number }>; unit: ApestScoreUnit }) {
  const maximum = unit === "percentage" ? 100 : 50;
  const center = 130;
  const radius = 92;
  const point = (index: number, value: number) => {
    const angle = -Math.PI / 2 + index * Math.PI * 2 / APEST_CODES.length;
    const distance = radius * Math.max(0, Math.min(1, value / maximum));
    return `${center + Math.cos(angle) * distance},${center + Math.sin(angle) * distance}`;
  };
  const ring = (scale: number) => APEST_CODES.map((_, index) => point(index, maximum * scale)).join(" ");
  const shape = scores.map(({ score }, index) => point(index, score)).join(" ");
  const scoreSummary = scores.map(({ code, score }) => `${APEST_PROFILES[code].shortLabel} ${formatScore(score, unit)}`).join(", ");

  return <aside className={styles.scoreSignature}>
    <p>La signature de ton profil</p>
    <svg className={styles.radarChart} viewBox="0 0 260 260" role="img" aria-label={`Graphique radar des sensibilités : ${scoreSummary}`}>
      {[.25, .5, .75, 1].map((scale) => <polygon className={styles.radarRing} points={ring(scale)} key={scale} />)}
      {APEST_CODES.map((code, index) => <line
        className={styles.radarAxis}
        key={code}
        x1={center}
        y1={center}
        x2={point(index, maximum).split(",")[0]}
        y2={point(index, maximum).split(",")[1]}
      />)}
      <polygon className={styles.radarShape} points={shape} />
      {scores.map(({ code, score }, index) => {
        const [cx, cy] = point(index, score).split(",").map(Number);
        const [labelX, labelY] = point(index, maximum * 1.17).split(",").map(Number);
        return <g key={code}>
          <circle cx={cx} cy={cy} r="5" fill={APEST_PROFILES[code].color} />
          <text x={labelX} y={labelY} textAnchor="middle" dominantBaseline="middle">{code}</text>
        </g>;
      })}
    </svg>
    <small>{unit === "raw" ? "Échelle originale sur 50 points" : "Données sources exprimées en pourcentage"}</small>
  </aside>;
}

function ProfilePortrait({ code, rank, score, unit, secondary = false }: { code: ApestCode; rank: "dominante" | "secondaire"; score: number; unit: ApestScoreUnit; secondary?: boolean }) {
  const profile = APEST_PROFILES[code];
  const report = APEST_REPORT_PROFILES[code];
  return <section className={`${styles.portrait} ${secondary ? styles.portraitSecondary : ""}`} style={{ "--profile": profile.color, "--profile-ink": profile.ink } as React.CSSProperties} aria-labelledby={`${rank}-heading`}>
    <header className={styles.portraitHeader}>
      <div>
        <p className={styles.eyebrow}>Ma sensibilité {rank}</p>
        <h2 id={`${rank}-heading`}>{profile.label}</h2>
        <strong>{profile.subtitle} · {formatScore(score, unit)}</strong>
      </div>
      <Image src={profile.icon} alt="" width={84} height={84} />
    </header>

    <div className={styles.portraitIntroduction}>
      <div>{report.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      <aside className={styles.keywords}>
        <span>En dix mots</span>
        <ol>{report.keywords.map((keyword) => <li key={keyword}>{keyword}</li>)}</ol>
      </aside>
    </div>

    <div className={styles.recognitionStrip}>
      <div><Compass size={22} /><span>Te reconnais-tu ?</span></div>
      <ul>{profile.recognitionSigns.map((item) => <li key={item}>{item}</li>)}</ul>
      <small>D’après Douglas Witherup, <i>Multipliers: Unlocking the Five Mindsets of Multiplication</i>, chapitre 6, p. 90-91. Adaptation pédagogique en français.</small>
    </div>

    <div className={styles.characteristics}>
      <EditorialSubheading icon={<Lightbulb size={20} />} eyebrow="Caractéristiques principales" title="Ce qui colore naturellement ta manière de contribuer" />
      <ul>{report.characteristics.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>

    <div className={styles.strengthsGrid}>
      <div>
        <EditorialSubheading icon={<Sprout size={20} />} eyebrow="Forces" title="Ce que cette sensibilité peut apporter" />
        <ol>{profile.strengths.map((item) => <li key={item}>{item}</li>)}</ol>
      </div>
      <blockquote>
        <span>Contribution au corps</span>
        <strong>{report.contribution.title}</strong>
        <p>{report.contribution.description}</p>
      </blockquote>
    </div>

    <div className={styles.functionsSection}>
      <EditorialSubheading icon={<HeartHandshake size={20} />} eyebrow="Fonctions et responsabilités" title="Comment cette sensibilité peut servir" />
      <div>{report.functions.map((item, index) => <article key={item.title}>
        <span>{String(index + 1).padStart(2, "0")}</span>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </article>)}</div>
    </div>

    <FiveQProfileSection code={code} />
  </section>;
}

function ProfileImbalances({ code, rank, score, unit, secondary = false }: { code: ApestCode; rank: "dominante" | "secondaire"; score: number; unit: ApestScoreUnit; secondary?: boolean }) {
  const profile = APEST_PROFILES[code];
  const report = APEST_REPORT_PROFILES[code];
  return <section className={`${styles.portrait} ${secondary ? styles.portraitSecondary : ""}`} style={{ "--profile": profile.color, "--profile-ink": profile.ink } as React.CSSProperties} aria-labelledby={`${rank}-imbalances-heading`}>
    <header className={styles.portraitHeader}>
      <div>
        <p className={styles.eyebrow}>Ma sensibilité {rank}</p>
        <h2 id={`${rank}-imbalances-heading`}>{profile.label}</h2>
        <strong>{profile.subtitle} · {formatScore(score, unit)}</strong>
      </div>
      <Image src={profile.icon} alt="" width={84} height={84} />
    </header>

    <div className={styles.blindSpots}>
      <header><p>Faiblesses, angles morts et zones de fragilité</p><h3>Une force gagne en maturité lorsqu’elle accepte d’être relue.</h3></header>
      <div>{report.blindSpots.map((item, index) => <article key={item.title}>
        <span>{String(index + 1).padStart(2, "0")}</span>
        <div><h4>{item.title}</h4><p>{item.description}</p></div>
      </article>)}</div>
    </div>

    <ImbalanceSection code={code} />
  </section>;
}

function JesusSection({ dominant, secondary }: { dominant: ApestCode; secondary: ApestCode }) {
  return <section className={styles.jesusSection} aria-labelledby="jesus-heading">
    <SectionHeading eyebrow="Jésus, le modèle des cinq sensibilités" title="Regarder à Jésus avant de regarder à un profil" id="jesus-heading">
      Les sensibilités ne sont pas des titres à revendiquer. Elles trouvent leur mesure et leur unité dans la manière de servir de Jésus.
    </SectionHeading>
    <div className={styles.jesusGrid}>
      {[dominant, secondary].filter((code, index, list) => list.indexOf(code) === index).map((code) => {
        const profile = APEST_PROFILES[code];
        return <article key={code} style={{ "--profile": profile.color } as React.CSSProperties}>
          <Image src={profile.icon} alt="" width={48} height={48} />
          <p>{profile.label}</p>
          <h3>{profile.christAsModel.description}</h3>
          <cite>{profile.christAsModel.reference}</cite>
          <span>Figures bibliques : {profile.biblicalExamples.join(" et ")}</span>
        </article>;
      })}
    </div>
  </section>;
}

function ReportFooter({ backHref }: { backHref: string }) {
  return <footer className={styles.footer}>
    <div className={styles.footerShell}>
      <div className={styles.footerVerse}>
        <p className={styles.eyebrow}>Éphésiens 4.11-13</p>
        <h2>Cinq sensibilités, un seul corps.</h2>
        <div className={styles.footerCopy}>
          <p>Tes résultats éclairent certaines tendances ministérielles. Ils ne définissent ni ton identité, ni ta valeur, ni ta fonction dans l’Église.</p>
          <p>Chaque sensibilité contribue à l’édification du corps du Christ et trouve sa richesse dans sa complémentarité avec les autres.</p>
        </div>
      </div>
      <div className={styles.footerBottom}>
        <Image src="/landing/ministry-icons-transparent.png" alt="" width={116} height={38} />
        <Link href={backHref}>Retour à Qui je suis</Link>
      </div>
    </div>
  </footer>;
}

function CombinationSection({ combination, dominant, secondary }: { combination: ApestCombination | null; dominant: ApestCode; secondary: ApestCode }) {
  const dominantProfile = APEST_PROFILES[dominant];
  const secondaryProfile = APEST_PROFILES[secondary];
  return <section className={styles.combinationSection} aria-labelledby="combination-heading">
    <SectionHeading eyebrow="La complémentarité de mes deux sensibilités" title={combination?.name ?? "Plusieurs sensibilités en équilibre"} id="combination-heading">
      {combination?.headline ?? "Une égalité demande d’observer les situations dans lesquelles chaque sensibilité prend naturellement l’initiative."}
    </SectionHeading>
    <div className={styles.combinationIdentity}>
      <ProfileToken code={dominant} label="dominante" />
      <span>avec</span>
      <ProfileToken code={secondary} label="secondaire" />
    </div>
    {combination ? <>
      <div className={styles.combinationText}>{combination.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      <div className={styles.combinationColumns}>
        <article><span>Ce que cette alliance rend possible</span><ul>{combination.contributions.map((item) => <li key={item}>{item}</li>)}</ul></article>
        <article><span>Les tensions à surveiller</span><ul>{combination.tensions.map((item) => <li key={item}>{item}</li>)}</ul></article>
      </div>
      <FiveQCombinationSection dominant={dominant} secondary={secondary} />
    </> : <div className={styles.combinationText}><p>Les scores ex æquo sont conservés tels quels. Aucun ordre n’est inventé pour produire artificiellement l’une des vingt combinaisons.</p></div>}
    <div className={styles.combinationSynthesis}>
      <div style={{ backgroundColor: dominantProfile.color }}><Image src={dominantProfile.icon} alt="" width={46} height={46} /><span>{dominantProfile.shortLabel}</span></div>
      <p>{combination?.summary ?? "Tes sensibilités principales sont appelées à coopérer avec les trois autres pour servir le corps dans sa diversité."}</p>
      <div style={{ backgroundColor: secondaryProfile.color }}><Image src={secondaryProfile.icon} alt="" width={46} height={46} /><span>{secondaryProfile.shortLabel}</span></div>
    </div>
  </section>;
}

function FiveQProfileSection({ code }: { code: ApestCode }) {
  const translation = FIVEQ_PROFILE_TRANSLATIONS[code];
  const original = getFiveQOriginalProfile(code);
  return <section className={styles.fiveQProfile} aria-labelledby={`fiveq-${code}`}>
    <header>
      <p>Rapport approfondi</p>
      <h3 id={`fiveq-${code}`}>L’éclairage de 5Q Central</h3>
      <span>Traduction française autorisée. Les contenus propres à Ministry School restent présentés séparément dans les sections précédentes.</span>
    </header>
    <blockquote>{translation.snapshot}</blockquote>
    <div className={styles.fiveQOverview}>{translation.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
    <div className={styles.fiveQApplications}>
      <article>
        <span>{translation.impact.label}</span>
        <h4>{translation.impact.heading}</h4>
        <ul>{translation.impact.points.map((point) => <li key={point}>{point}</li>)}</ul>
        <p>{translation.impact.conclusion}</p>
      </article>
      <aside>
        <span>Fonctions mises en avant par 5Q</span>
        <ol>{translation.functions.map((item) => <li key={item.title}><strong>{item.title}</strong><p>{item.description}</p></li>)}</ol>
      </aside>
    </div>
    <details className={styles.originalText}>
      <summary>Consulter le texte anglais original</summary>
      <p>{original.snapshot.description}</p>
      {original.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </details>
    <SourceCredit />
  </section>;
}

function ImbalanceSection({ code }: { code: ApestCode }) {
  const report = APEST_REPORT_PROFILES[code];
  const fiveQ = FIVEQ_PROFILE_TRANSLATIONS[code];
  const original = getFiveQOriginalProfile(code);
  return <section className={styles.imbalanceSection} aria-labelledby={`imbalance-${code}`}>
    <header className={styles.imbalanceHeader}>
      <p>Les risques de déséquilibre</p>
      <h3 id={`imbalance-${code}`}>{report.imbalance.title}</h3>
      <span>Un risque n’est ni un diagnostic ni une fatalité. Il aide à discerner comment une force peut perdre sa juste mesure lorsqu’elle s’isole des autres sensibilités.</span>
    </header>
    <div className={styles.imbalanceColumns}>
      <article>
        <span>Pour toi</span>
        <p>{report.imbalance.individual.description}</p>
        <ul>{fiveQ.blindSpots.points.map((point) => <li key={point}>{point}</li>)}</ul>
        <small>Repères 5Q Central, traduction française.</small>
      </article>
      <article>
        <span>Pour une communauté</span>
        <p>{report.imbalance.community.description}</p>
        <ul>{report.imbalance.community.consequences.map((consequence) => <li key={consequence}>{consequence}</li>)}</ul>
        <small>Analyse éditoriale Ministry School.</small>
      </article>
    </div>
    <div className={styles.rebalancing}>
      <header><span>Retrouver la complémentarité</span><h4>Aucune sensibilité n’est appelée à porter seule la vie de l’Église.</h4></header>
      <div>{report.imbalance.rebalancing.map((item) => {
        const profile = APEST_PROFILES[item.code];
        return <article key={item.code}><span style={{ backgroundColor: profile.color }}><Image src={profile.icon} alt="" width={34} height={34} /></span><div><strong>{profile.label}</strong><p>{item.contribution}</p></div></article>;
      })}</div>
    </div>
    <details className={styles.originalText}>
      <summary>Consulter les repères anglais originaux de 5Q</summary>
      <p>{original.blindSpots.info}</p>
      <ul>{original.blindSpots.points.map((point) => <li key={point}>{point}</li>)}</ul>
    </details>
  </section>;
}

function FiveQCombinationSection({ dominant, secondary }: { dominant: ApestCode; secondary: ApestCode }) {
  const translation = getFiveQCombinationTranslation(dominant, secondary);
  const original = getFiveQOriginalCombination(dominant, secondary);
  if (!translation || !original) return null;
  return <section className={styles.fiveQCombination} aria-labelledby="fiveq-combination-heading">
    <header><p>Lecture complémentaire</p><h3 id="fiveq-combination-heading">{translation.title}</h3></header>
    <blockquote>{translation.snapshot}</blockquote>
    <div>{translation.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
    <details className={styles.originalText}>
      <summary>Consulter le texte anglais original</summary>
      <p>{original.snapshot.description}</p>
      <h4>{original.detailed.shortTitle}</h4>
      {original.detailed.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </details>
    <SourceCredit />
  </section>;
}

function SourceCredit() {
  return <small className={styles.sourceCredit}>Source : {FIVEQ_SOURCE_LABEL}. Traduction française publiée avec autorisation.</small>;
}

function GrowthSection({ dominant, secondary, combination }: { dominant: ApestCode; secondary: ApestCode; combination: ApestCombination | null }) {
  const dominantProfile = APEST_PROFILES[dominant];
  const secondaryProfile = APEST_PROFILES[secondary];
  const practices = [...APEST_REPORT_PROFILES[dominant].growthPractices, ...APEST_REPORT_PROFILES[secondary].growthPractices].slice(0, 5);
  const questions = combination?.growthQuestions ?? [dominantProfile.reflection, secondaryProfile.reflection];
  return <section className={styles.growthSection} aria-labelledby="growth-heading">
    <SectionHeading eyebrow="Grandir dans mon appel" title="Passer de la découverte à une pratique plus mûre" id="growth-heading">
      Le but n’est pas de renforcer tes préférences, mais de laisser tes sensibilités devenir plus humbles, plus fécondes et plus complémentaires.
    </SectionHeading>
    <div className={styles.growthGrid}>
      <div>
        <h3>Des pratiques à expérimenter</h3>
        <ol>{practices.map((practice, index) => <li key={practice}><span>{String(index + 1).padStart(2, "0")}</span>{practice}</li>)}</ol>
      </div>
      <div>
        <h3>Des questions pour ta relecture</h3>
        <ul>{questions.map((question) => <li key={question}>{question}</li>)}</ul>
      </div>
    </div>
    <div className={styles.multiplicationNote}>
      <BookOpenText size={22} />
      <div><p>Multiplier ta sensibilité</p><strong>{dominantProfile.multiplication.question}</strong><span>{secondaryProfile.multiplication.description}</span></div>
    </div>
  </section>;
}

function ProfileToken({ code, label }: { code: ApestCode; label: string }) {
  const profile = APEST_PROFILES[code];
  return <div className={styles.profileToken}><span style={{ backgroundColor: profile.color }}><Image src={profile.icon} alt="" width={44} height={44} /></span><div><small>{label}</small><strong>{profile.shortLabel}</strong></div></div>;
}

function SectionHeading({ eyebrow, title, id, children }: { eyebrow: string; title: string; id: string; children?: React.ReactNode }) {
  return <header className={styles.sectionHeading}>
    <p>{eyebrow}</p>
    <h2 id={id}>{title}</h2>
    {children ? <span>{children}</span> : null}
  </header>;
}

function EditorialSubheading({ icon, eyebrow, title }: { icon: React.ReactNode; eyebrow: string; title: string }) {
  return <header className={styles.editorialSubheading}><span>{icon}{eyebrow}</span><h3>{title}</h3></header>;
}

function scoreWidth(score: number, unit: ApestScoreUnit) {
  const maximum = unit === "percentage" ? 100 : 50;
  return Math.max(0, Math.min(100, score / maximum * 100));
}

function formatScore(score: number, unit: ApestScoreUnit) {
  return unit === "percentage" ? `${score} %` : `${score}/50`;
}
