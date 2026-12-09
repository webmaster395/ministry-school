import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { APEST_CODES, APEST_EDITORIAL, APEST_PROFILES, formatApestCodes, type ApestCode } from "@/lib/apest/config";
import type { StudentApestResult } from "@/lib/apest/student";
import styles from "./result.module.css";

type Props = { result: StudentApestResult; backHref?: string };

export default function ApestResultExperience({ result, backHref = "/etudiant/identite" }: Props) {
  const dominantCodes = result.dominantCodes.length ? result.dominantCodes : ["A" as const];
  const dominant = APEST_PROFILES[dominantCodes[0]];
  const detailedCodes = [...new Set([...dominantCodes, ...result.secondaryCodes])];
  const orderedScores = APEST_CODES.map((code) => ({ code, score: Number(result.scores[code]) }))
    .sort((left, right) => right.score - left.score || APEST_CODES.indexOf(left.code) - APEST_CODES.indexOf(right.code));
  const maxScore = Math.max(...orderedScores.map((item) => item.score), 1);

  return <main className={styles.page} style={{ "--dominant": dominant.color, "--dominant-ink": dominant.ink } as React.CSSProperties}>
    <header className={styles.hero}>
      <Link href={backHref} className={styles.back}><ArrowLeft size={16} /> Qui je suis</Link>
      <span className={styles.heroRings} aria-hidden="true" />
      <Image className={styles.heroIcon} src={dominant.icon} alt="" width={192} height={192} priority />
      <div className={styles.heroCopy}><p>Ministère</p><h1>{result.firstName}, voici tes sensibilités ministérielles.</h1><span>Découvre comment tes sensibilités peuvent s’exprimer et contribuer à la mission de l’Église.</span></div>
      <div className={styles.leadingProfiles}>
        <ProfileSummary label={dominantCodes.length > 1 ? "Sensibilités dominantes" : "Sensibilité dominante"} codes={dominantCodes} />
        {result.secondaryCodes.length ? <ProfileSummary label={result.secondaryCodes.length > 1 ? "Sensibilités secondaires" : "Sensibilité secondaire"} codes={result.secondaryCodes} /> : null}
      </div>
    </header>

    <section className={styles.results} aria-labelledby="apest-scores-title">
      <SectionHeading index="01" title="Mes résultats" id="apest-scores-title">Les scores sont classés du plus élevé au plus faible. Ils restent exprimés dans l’unité du test d’origine.</SectionHeading>
      <div className={styles.bars}>{orderedScores.map(({ code, score }, index) => {
        const profile = APEST_PROFILES[code];
        const width = result.scoreUnit === "percentage" ? Math.min(score, 100) : score / maxScore * 100;
        return <div className={`${styles.barRow} ${index < dominantCodes.length + result.secondaryCodes.length ? styles.barLeading : ""}`} key={code}>
          <div className={styles.barLabel}><span><Image src={profile.icon} alt="" width={34} height={34} /><strong>{profile.label}</strong></span><b>{score}{result.scoreUnit === "percentage" ? " %" : ""}</b></div>
          <div className={styles.track} aria-hidden="true"><span style={{ width: `${width}%`, backgroundColor: profile.color }} /></div>
        </div>;
      })}</div>
    </section>

    <EditorialQuote quote={APEST_EDITORIAL.openingQuote} />

    <section className={styles.understand} aria-label="Comprendre mes sensibilités">
      <p className={styles.readingNote}>Ces repères décrivent des tendances possibles. Ils ne t’enferment pas dans une identité ou une fonction.</p>
      <div className={styles.profileDetails}>{detailedCodes.map((code, index) => <ProfileDetail key={code} code={code} score={result.scores[code]} unit={result.scoreUnit} rank={index < dominantCodes.length ? "dominante" : "secondaire"} />)}</div>
    </section>

    <section className={styles.multiplicationConclusion}>
      <EditorialQuote quote={APEST_EDITORIAL.leadershipQuote} compact />
      <div className={styles.multiplicationConclusionCopy}>
        <p>Ensemble</p><h2>{APEST_EDITORIAL.multiplicationConclusion.title}</h2><span>{APEST_EDITORIAL.multiplicationConclusion.description}</span>
        <ul>{APEST_EDITORIAL.multiplicationConclusion.questions.map((question) => <li key={question}>{question}</li>)}</ul>
        <cite>{APEST_EDITORIAL.multiplicationConclusion.reference}</cite>
      </div>
    </section>

    <footer className={styles.conclusion}>
      <p>Conclusion</p><h2>Cinq sensibilités, un seul corps.</h2>
      <div><p>Tes résultats constituent un outil pour mieux comprendre tes sensibilités ministérielles. Ils ne définissent ni ton identité, ni ta valeur, ni ta fonction dans l’Église.</p><p>Chaque sensibilité contribue à l’édification du corps du Christ et trouve sa richesse dans sa complémentarité avec les autres.</p></div>
      <cite>Éphésiens 4.11-13</cite><Link href={backHref}>Retour à Qui je suis <ArrowRight size={16} /></Link>
    </footer>
  </main>;
}

function SectionHeading({ index, title, id, children }: { index: string; title: string; id: string; children: React.ReactNode }) {
  return <div className={styles.sectionHeading}><p>{index}</p><div><h2 id={id}>{title}</h2><span>{children}</span></div></div>;
}

function ProfileSummary({ label, codes }: { label: string; codes: ApestCode[] }) {
  return <div><span>{label}</span><strong>{formatApestCodes(codes)}</strong></div>;
}

function EditorialQuote({ quote, compact = false }: { quote: { text: string; author: string; reference: string }; compact?: boolean }) {
  return <figure className={`${styles.editorialQuote} ${compact ? styles.editorialQuoteCompact : ""}`}><blockquote>« {quote.text} »</blockquote><figcaption><strong>{quote.author}</strong><span>{quote.reference}</span></figcaption></figure>;
}

function ProfileDetail({ code, score, unit, rank }: { code: ApestCode; score: number; unit: "raw" | "percentage"; rank: "dominante" | "secondaire" }) {
  const profile = APEST_PROFILES[code];
  return <article className={styles.profileDetail} style={{ "--profile": profile.color, "--profile-ink": profile.ink } as React.CSSProperties}>
    <header><Image src={profile.icon} alt="" width={88} height={88} /><div><p>Sensibilité {rank}</p><h3>{profile.label}</h3><span>{profile.subtitle} · Score : {score}{unit === "percentage" ? " %" : ""}</span></div></header>
    <div className={styles.profileFlow}>
      <ProfileSection index="02" title="Tu es sûrement…"><p>{profile.description}</p></ProfileSection>
      <ProfileSection index="03" title="Te reconnais-tu ?" tone="recognition"><ul>{profile.recognitionSigns.map((item) => <li key={item}>{item}</li>)}</ul><small>{APEST_EDITORIAL.adaptedSource}</small></ProfileSection>
      <ProfileSection index="04" title="Tes forces"><ul>{profile.strengths.map((item) => <li key={item}>{item}</li>)}</ul></ProfileSection>
      <ProfileSection index="05" title="Tes points de vigilance"><ul>{profile.watchPoints.map((item) => <li key={item}>{item}</li>)}</ul></ProfileSection>
      <ProfileSection index="06" title="Jésus, le modèle de cette sensibilité" tone="christ"><p>{profile.christAsModel.description}</p><cite>{profile.christAsModel.reference}</cite></ProfileSection>
      <ProfileSection index="07" title="Les figures bibliques"><p className={styles.figures}>{profile.biblicalExamples.join(" et ")}.</p></ProfileSection>
      <ProfileSection index="08" title="Pour aller plus loin" tone="reflection"><p>{profile.reflection}</p></ProfileSection>
      <ProfileSection index="09" title="Multiplier ta sensibilité" tone="multiplication"><p>{profile.multiplication.description}</p><strong>{profile.multiplication.question}</strong><small>{APEST_EDITORIAL.adaptedSource}</small></ProfileSection>
    </div>
  </article>;
}

function ProfileSection({ index, title, tone, children }: { index: string; title: string; tone?: "recognition" | "christ" | "reflection" | "multiplication"; children: React.ReactNode }) {
  return <section className={`${styles.profileSection} ${tone ? styles[tone] : ""}`}><div className={styles.profileSectionTitle}><span>{index}</span><h4>{title}</h4></div><div className={styles.profileSectionBody}>{children}</div></section>;
}
