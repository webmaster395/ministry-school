import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpenText, Compass, Eye, Layers3 } from "lucide-react";
import { APEST_CODES, APEST_PROFILES, type ApestCode } from "@/lib/apest/config";
import { APOSTOLIC_TEACHING_PROTOTYPE } from "@/lib/apest/report-prototype";
import type { StudentApestResult } from "@/lib/apest/student";
import styles from "./prototype.module.css";

const SCORE_MAXIMUM = 50;

type Props = { result: StudentApestResult };

export default function PrototypeResultExperience({ result }: Props) {
  const report = APOSTOLIC_TEACHING_PROTOTYPE;
  const dominant = APEST_PROFILES[report.dominantCode];
  const secondary = APEST_PROFILES[report.secondaryCode];
  const scores = APEST_CODES.map((code) => ({ code, score: Number(result.scores[code]) }))
    .sort((left, right) => right.score - left.score || APEST_CODES.indexOf(left.code) - APEST_CODES.indexOf(right.code));

  return <main
    className={styles.page}
    style={{
      "--dominant": dominant.color,
      "--dominant-ink": dominant.ink,
      "--secondary": secondary.color,
      "--secondary-ink": secondary.ink,
    } as React.CSSProperties}
  >
    <header className={styles.hero}>
      <nav className={styles.heroNav}>
        <Link href="/preview/mon-identite"><ArrowLeft size={16} /> Qui je suis</Link>
        <span>Prototype de restitution</span>
      </nav>
      <div className={styles.heroGrid}>
        <div className={styles.heroCopy}>
          <p>Mon profil APEST</p>
          <h1>{result.firstName}, découvre la manière dont tes deux sensibilités principales coopèrent.</h1>
          <div className={styles.heroProfiles}>
            <ProfileMark code={report.dominantCode} label="Dominante" score={result.scores[report.dominantCode]} />
            <span className={styles.profileJoin} aria-hidden="true">+</span>
            <ProfileMark code={report.secondaryCode} label="Secondaire" score={result.scores[report.secondaryCode]} />
          </div>
        </div>
        <div className={styles.heroArtwork}>
          <Image src={dominant.artwork} alt="" fill priority sizes="(max-width: 720px) 100vw, 42vw" />
          <div className={styles.secondarySeal}>
            <Image src={secondary.icon} alt="" width={50} height={50} />
            <span>Sensibilité secondaire</span>
            <strong>{secondary.shortLabel}</strong>
          </div>
        </div>
      </div>
    </header>

    <section className={styles.profileSection} aria-labelledby="profile-title">
      <SectionHeading index="01" eyebrow="Vue d’ensemble" title="Mon profil APEST" id="profile-title">
        Les cinq scores restent exprimés sur leur échelle d’origine de 50 points. Ils ne sont ni recalculés ni normalisés.
      </SectionHeading>
      <div className={styles.profileLayout}>
        <div className={styles.scoreChart} aria-label="Scores APEST sur 50">
          {scores.map(({ code, score }) => <ScoreRow
            key={code}
            code={code}
            score={score}
            rank={code === report.dominantCode ? "dominante" : code === report.secondaryCode ? "secondaire" : undefined}
          />)}
        </div>
        <article className={styles.combinationIntro}>
          <p>Ta combinaison</p>
          <h2>{report.name}</h2>
          <strong>{report.shortTitle}</strong>
          <span>{report.summary}</span>
          <a href="#combinaison">Comprendre cette combinaison <ArrowRight size={16} /></a>
        </article>
      </div>
    </section>

    <section className={styles.dominantSection} aria-labelledby="dominant-title">
      <SectionHeading index="02" eyebrow="Sensibilité dominante" title="Comprendre ma sensibilité apostolique" id="dominant-title">
        Une lecture approfondie de ce qui te met en mouvement, de ta contribution et des points qui demandent ton attention.
      </SectionHeading>

      <div className={styles.longRead}>
        {report.dominant.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>

      <div className={styles.characteristics}>
        <div className={styles.subheading}><Compass size={22} /><span>Caractéristiques principales</span></div>
        <ul>{report.dominant.characteristics.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>

      <div className={styles.strengthsBlock}>
        <EditorialTitle eyebrow="Forces et contributions" title="Ce que tu peux apporter au mouvement" />
        <div className={styles.numberedList}>{report.dominant.strengths.map((strength, index) => <article key={strength.title}>
          <span>0{index + 1}</span><div><h3>{strength.title}</h3><p>{strength.description}</p></div>
        </article>)}</div>
      </div>

      <aside className={styles.impactBlock}>
        <div><Layers3 size={28} /><p>Impact sur la communauté</p></div>
        <blockquote>{report.dominant.impact.title}</blockquote>
        <p>{report.dominant.impact.description}</p>
      </aside>

      <div className={styles.functionsBlock}>
        <EditorialTitle eyebrow="Fonctions et responsabilités" title="Comment cette sensibilité peut servir" />
        <div className={styles.functions}>{report.dominant.functions.map((item, index) => <article key={item.title}>
          <span>{String(index + 1).padStart(2, "0")}</span><h3>{item.title}</h3><p>{item.description}</p>
        </article>)}</div>
      </div>

      <div className={styles.blindSpots}>
        <div className={styles.blindSpotsIntro}><Eye size={26} /><p>Angles morts et zones de fragilité</p><h2>Une force gagne en maturité lorsqu’elle accepte d’être relue.</h2></div>
        <div className={styles.blindSpotRows}>{report.dominant.blindSpots.map((item, index) => <article key={item.title}>
          <span>{String(index + 1).padStart(2, "0")}</span><div><h3>{item.title}</h3><p>{item.description}</p></div>
        </article>)}</div>
      </div>
    </section>

    <section className={styles.secondarySection} aria-labelledby="secondary-title">
      <SectionHeading index="03" eyebrow="Sensibilité secondaire" title="Comprendre ma sensibilité doctorale" id="secondary-title">
        Elle ne remplace pas ta dominante. Elle lui apporte une autre manière de regarder, de décider et de transmettre.
      </SectionHeading>
      <div className={styles.secondaryLead}>
        <div className={styles.secondaryIcon}><Image src={secondary.icon} alt="" width={116} height={116} /></div>
        <div>{report.secondary.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      </div>
      <div className={styles.secondaryContributions}>
        <EditorialTitle eyebrow="Contribution et complémentarité" title="Ce que la doctorale apporte à ton élan apostolique" />
        <div>{report.secondary.contributions.map((item, index) => <article key={item.title}>
          <span>{String(index + 1).padStart(2, "0")}</span><h3>{item.title}</h3><p>{item.description}</p>
        </article>)}</div>
      </div>
    </section>

    <section id="combinaison" className={styles.combinationSection} aria-labelledby="combination-title">
      <SectionHeading index="04" eyebrow="Association des deux sensibilités" title="Comprendre ma combinaison" id="combination-title">
        Le profil dominant donne l’impulsion. Le profil secondaire précise la manière dont cette impulsion peut prendre forme.
      </SectionHeading>
      <div className={styles.combinationTitle}>
        <div className={styles.combinationIcons}>
          <Image src={dominant.icon} alt="" width={76} height={76} />
          <span>+</span>
          <Image src={secondary.icon} alt="" width={76} height={76} />
        </div>
        <p>Apostolique + doctorale</p>
        <h2>{report.name}</h2>
        <strong>{report.shortTitle}</strong>
      </div>
      <div className={styles.combinationDescription}>{report.combination.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      <div className={styles.particularities}>
        <div className={styles.subheading}><BookOpenText size={22} /><span>Particularités de ta combinaison</span></div>
        <ol>{report.combination.particularities.map((item) => <li key={item}>{item}</li>)}</ol>
      </div>
      <div className={styles.complementarity}>
        <article style={{ "--profile-color": dominant.color } as React.CSSProperties}><span>A</span><h3>L’impulsion apostolique</h3><p>{report.combination.complementarity.dominant}</p></article>
        <div aria-hidden="true"><ArrowRight /></div>
        <article style={{ "--profile-color": secondary.color } as React.CSSProperties}><span>T</span><h3>La profondeur doctorale</h3><p>{report.combination.complementarity.secondary}</p></article>
      </div>
      <blockquote className={styles.synthesis}>{report.combination.complementarity.synthesis}</blockquote>
    </section>

    <footer className={styles.footer}>
      <p>Un outil de discernement, pas une étiquette</p>
      <h2>Cinq sensibilités, un seul corps.</h2>
      <span>Tes résultats éclairent certaines tendances ministérielles. Ils ne définissent ni ton identité, ni ta valeur, ni ta fonction dans l’Église.</span>
      <cite>Éphésiens 4.11-13</cite>
      <Link href="/preview/mon-identite">Retour à Qui je suis <ArrowRight size={16} /></Link>
    </footer>
  </main>;
}

function ProfileMark({ code, label, score }: { code: ApestCode; label: string; score: number }) {
  const profile = APEST_PROFILES[code];
  return <div className={styles.profileMark}>
    <span className={styles.profileMarkIcon} style={{ backgroundColor: profile.color }}><Image src={profile.icon} alt="" width={44} height={44} /></span>
    <span><small>{label}</small><strong>{profile.shortLabel}</strong><b>{score}/50</b></span>
  </div>;
}

function ScoreRow({ code, score, rank }: { code: ApestCode; score: number; rank?: "dominante" | "secondaire" }) {
  const profile = APEST_PROFILES[code];
  return <div className={`${styles.scoreRow} ${rank ? styles.scoreLeading : ""}`}>
    <div className={styles.scoreMeta}><span><Image src={profile.icon} alt="" width={28} height={28} /><strong>{profile.label}</strong>{rank ? <small>{rank}</small> : null}</span><b>{score}<i>/50</i></b></div>
    <div className={styles.scoreTrack} aria-hidden="true"><span style={{ width: `${score / SCORE_MAXIMUM * 100}%`, backgroundColor: profile.color }} /></div>
  </div>;
}

function SectionHeading({ index, eyebrow, title, id, children }: { index: string; eyebrow: string; title: string; id: string; children: React.ReactNode }) {
  return <div className={styles.sectionHeading}>
    <span>{index}</span>
    <div><p>{eyebrow}</p><h2 id={id}>{title}</h2><em>{children}</em></div>
  </div>;
}

function EditorialTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return <div className={styles.editorialTitle}><p>{eyebrow}</p><h2>{title}</h2></div>;
}
