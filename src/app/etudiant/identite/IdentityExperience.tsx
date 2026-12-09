"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, BookOpen, Check, Grid3X3, Plus } from "lucide-react";
import { useRef, useState } from "react";
import AvatarEditor from "@/components/AvatarEditor";
import type { IdentityResult } from "@/lib/identity/dashboard";
import { visibleMappProfileName } from "@/lib/mapp/visible-profile";
import { APEST_PROFILES, formatApestCodes, parseApestScores, rankApestScores, type ApestCode } from "@/lib/apest/config";
import styles from "./identity.module.css";

export type IdentityStoryItem = {
  key: string;
  name: string;
  category: "Identité" | "Finance";
  href: string;
  image: string;
  status: "not-started" | "completed" | "available";
  measurable: boolean;
  external?: boolean;
  dismissOnOpen?: boolean;
  links?: Array<{ name: string; href: string; external?: boolean }>;
};
export type IdentityTodoItem = {
  key: string;
  appId: string;
  name: string;
  description: string;
  href: string;
  imageUrl: string;
  category: string;
  importance: "priority" | "recommended" | "optional";
  order: number;
  external: boolean;
};

export type IdentityFeedItem =
  | { type: "todo"; key: string; todo: IdentityTodoItem }
  | { type: "result"; key: string; result: IdentityResult };

type Props = {
  userId: string;
  fullName: string;
  status: string;
  avatarUrl: string | null;
  studentCount: number;
  months: number;
  completedTests: number;
  stories: IdentityStoryItem[];
  feed: IdentityFeedItem[];
  toolArtwork?: Partial<Record<"fruit" | "gifts" | "skills", { title: string; image: string; href: string }>>;
};

const mappImages: Record<string, string> = {
  D: "/apps/profil-mapp/images/profile-cards/paul-hero-hd-v2.webp",
  I: "/apps/profil-mapp/images/profile-cards/pierre-hero-hd-v2.webp",
  S: "/apps/profil-mapp/images/profile-cards/abraham-hero-hd-v2.webp",
  C: "/apps/profil-mapp/images/profile-cards/moise-hero-hd-v2.webp",
  conquerant: "/apps/profil-mapp/images/profile-cards/paul-hero-hd-v2.webp",
  communiquant: "/apps/profil-mapp/images/profile-cards/pierre-hero-hd-v2.webp",
  facilitateur: "/apps/profil-mapp/images/profile-cards/abraham-hero-hd-v2.webp",
  analyste: "/apps/profil-mapp/images/profile-cards/moise-hero-hd-v2.webp",
};

const resultArtwork = {
  fruit: {
    title: "Fruit de l’Esprit",
    eyebrow: "Je suis ce que je suis",
    image: "/apps/grace-identity/fruit-spirit-blue-violet-grape-post-v26.png",
    href: "/etudiant/identite/fruit-de-lesprit",
  },
  gifts: {
    title: "Dons spirituels",
    eyebrow: "Je suis ce que je suis",
    image: "/identity/posts/dons-spirituels.webp",
    href: "/etudiant/identite/dons-spirituels",
  },
  skills: {
    title: "Compétences naturelles",
    eyebrow: "Je suis ce que je suis",
    image: "/identity/posts/competences-naturelles.webp",
    href: "/etudiant/identite/competences-naturelles",
  },
  generopoly: {
    title: "Mon profil financier",
    eyebrow: "Généropoly",
    image: "/identity/posts/generopoly.webp",
    href: "/apps/generopoly",
  },
  "life-line": {
    title: "Ma ligne de vie",
    eyebrow: "Mon identité",
    image: "/identity/posts/ligne-de-vie.webp",
    href: "/etudiant/ligne-de-vie",
  },
} as const;

function ResultPost({ result, firstName, toolArtwork, apestHref }: { result: IdentityResult; firstName: string; toolArtwork?: Props["toolArtwork"]; apestHref?: string }) {
  if (result.kind === "heroes-motors") {
    return (
      <Link
        className={`${styles.post} ${styles.heroesPost} ${styles.imagePost}`}
        href="/etudiant/identite/mes-moteurs"
        aria-label="Ouvrir Mes héros, mes moteurs"
      >
        <span className={styles.heroesGlow} aria-hidden="true" />
        <span className={styles.postShade} />
        <span className={styles.postCopy}>
          <span className={styles.postKicker}>Test des héros</span>
          <strong>Moi, {firstName}, je suis…</strong>
          <span className={styles.openPost}>Voir le résultat <ArrowRight size={15} /></span>
        </span>
      </Link>
    );
  }

  if (result.kind === "mapp") {
    const primary = visibleMappProfileName(result.primaryCode, "Profil MAPP");
    const secondary = result.secondaryCode ? visibleMappProfileName(result.secondaryCode, "") || null : null;
    const image = result.primaryCode ? mappImages[result.primaryCode] : null;
    const resultQuery = new URLSearchParams();
    if (result.resultRevisionId) resultQuery.set("revision", result.resultRevisionId);
    if (result.native) resultQuery.set("native", "1");
    if (result.legacy) resultQuery.set("legacy", "1");
    const resultHref = result.attemptId
      ? `/apps/profil-mapp/test/${result.attemptId}/resultat${resultQuery.size ? `?${resultQuery.toString()}` : ""}`
      : "/apps/profil-mapp";
    return (
      <Link className={`${styles.post} ${styles.mappPost}`} href={resultHref} aria-label="Ouvrir mon résultat Profil MAPP">
        {image ? <Image className={styles.postImage} src={image} alt="" fill priority sizes="(max-width: 767px) 33vw, 320px" /> : null}
        <span className={styles.postShade} />
        <span className={styles.postCopy}>
          <span className={styles.postKicker}>Profil MAPP</span>
          <strong>{primary}</strong>
          {secondary ? <small>avec {secondary}</small> : null}
          <span className={styles.openPost}>Voir le résultat <ArrowRight size={15} /></span>
        </span>
      </Link>
    );
  }

  if (result.kind === "apest") {
    const scores = parseApestScores(result.results && typeof result.results === "object" ? (result.results as { scores?: unknown }).scores : null);
    const ranking = scores ? rankApestScores(scores) : { dominant: (result.primaryCodes ?? [result.primaryCode].filter(Boolean)) as ApestCode[], secondary: (result.secondaryCodes ?? [result.secondaryCode].filter(Boolean)) as ApestCode[] };
    const dominant = ranking.dominant.length ? ranking.dominant : ["A" as const];
    const lead = APEST_PROFILES[dominant[0]];
    if (dominant.length === 1) {
      return <Link
        className={`${styles.post} ${styles.apestArtworkPost}`}
        href={apestHref ?? "/etudiant/identite/sensibilites-ministerielles"}
        aria-label={`Ouvrir mes sensibilités ministérielles : ${lead.label}`}
      >
        <Image
          className={styles.apestArtwork}
          src={lead.artwork}
          alt=""
          fill
          sizes="(max-width: 767px) 33vw, 320px"
        />
      </Link>;
    }
    const centralTitle = dominant.length === 1 ? <>Ma sensibilité<br />{lead.shortLabel}</> : <>Mes sensibilités<br />{formatApestCodes(dominant)}</>;
    const secondaryLabel = ranking.secondary.length
      ? `${ranking.secondary.length > 1 ? "Sensibilités secondaires" : "Sensibilité secondaire"} : ${formatApestCodes(ranking.secondary)}`
      : "";
    const secondary = dominant.length > 1 ? `Ex æquo${secondaryLabel ? `. ${secondaryLabel}` : ""}` : secondaryLabel;
    return <Link
      className={`${styles.post} ${styles.apestPost} ${dominant.length > 1 ? styles.apestTie : ""}`}
      href={apestHref ?? "/etudiant/identite/sensibilites-ministerielles"}
      aria-label="Ouvrir mes sensibilités ministérielles"
      style={{ "--apest-bg": lead.color, "--apest-ink": lead.ink } as React.CSSProperties}
    >
      <Image className={styles.apestIcon} src={lead.icon} alt="" width={192} height={192} />
      <span className={styles.apestCopy}>
        <span className={styles.apestKicker}>Ministère</span>
        <strong>{centralTitle}</strong>
        <small>{secondary}</small>
      </span>
      <span className={styles.apestArrow} aria-hidden="true"><ArrowRight /></span>
    </Link>;
  }

  if (result.kind in resultArtwork) {
    const baseArtwork = resultArtwork[result.kind as keyof typeof resultArtwork];
    const override = result.kind === "fruit" || result.kind === "gifts" || result.kind === "skills" ? toolArtwork?.[result.kind] : undefined;
    const artwork = { ...baseArtwork, ...override };
    return (
      <Link className={`${styles.post} ${styles.imagePost} ${result.kind === "fruit" ? styles.fruitPost : ""}`} href={artwork.href} aria-label={`Ouvrir mon résultat ${artwork.title}`}>
        <Image
          className={styles.postImage}
          src={artwork.image}
          alt=""
          fill
          sizes="(max-width: 767px) 33vw, 320px"
        />
        <span className={styles.postShade} />
        <span className={styles.postCopy}>
          <span className={styles.postKicker}>{artwork.eyebrow}</span>
          <strong>{artwork.title}</strong>
          <span className={styles.openPost}>Voir le résultat <ArrowRight size={15} /></span>
        </span>
      </Link>
    );
  }

  return null;
}

function TodoPost({ item, onOpen }: { item: IdentityTodoItem; onOpen: () => void }) {
  return (
    <Link
      className={`${styles.post} ${styles.todoPost} ${styles.imagePost}`}
      href={item.href}
      target={item.external ? "_blank" : undefined}
      rel={item.external ? "noreferrer" : undefined}
      onClick={item.external ? onOpen : undefined}
      aria-label={`Commencer ${item.name}`}
    >
      <Image className={styles.postImage} src={item.imageUrl} alt="" fill sizes="(max-width: 767px) 33vw, 320px" />
      <span className={styles.todoShade} aria-hidden="true" />
      <span className={styles.todoBadge}>À faire</span>
      <span className={styles.postCopy}>
        <span className={styles.postKicker}>{item.category}</span>
        <strong>{item.name}</strong>
        {item.description ? <small className={styles.todoDescription}>{item.description}</small> : null}
        <span className={styles.openPost}>Commencer <ArrowRight size={15} /></span>
      </span>
    </Link>
  );
}

export default function IdentityExperience(props: Props) {
  const [hiddenTodoKeys, setHiddenTodoKeys] = useState<Set<string>>(() => new Set());
  const [hiddenStoryKeys, setHiddenStoryKeys] = useState<Set<string>>(() => new Set());
  const feedRef = useRef<HTMLElement>(null);
  const nameParts = props.fullName.trim().split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] || "Mon identité";

  function openUpcoming() {
    requestAnimationFrame(() => feedRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  const visibleFeed = props.feed.filter((item) => item.type === "result" || !hiddenTodoKeys.has(item.key));
  const publicationLabel = `publication${visibleFeed.length > 1 ? "s" : ""}`;
  const visibleStories = props.stories.filter((story) => !hiddenStoryKeys.has(story.key));
  const measurableStories = visibleStories.filter((story) => story.measurable);
  const completedStoryCount = measurableStories.filter((story) => story.status === "completed").length;
  const remainingStoryCount = measurableStories.length - completedStoryCount;
  const nextStory = measurableStories.find((story) => story.status !== "completed");

  return (
    <div className={styles.page}>
      <header className={styles.profile}>
        <div className={styles.avatarRing}>
          <div className={styles.avatar}>
            <AvatarEditor
              userId={props.userId}
              fullName={props.fullName}
              initialUrl={props.avatarUrl}
              variant="identity"
            />
          </div>
        </div>
        <div className={styles.profileContent}>
          <div className={styles.nameLine}>
            <h1>{firstName}</h1>
            <span className={styles.certifiedStatus}>{props.status}<BadgeCheck aria-label="Profil certifié" /></span>
          </div>
          <div className={styles.metrics} aria-label="Mes statistiques Ministry School">
            <div><strong>{props.studentCount}</strong><span>Étudiants à mes côtés</span></div>
            <div><strong>{props.months}</strong><span>Mois ensemble</span></div>
            <div><strong>{props.completedTests}</strong><span>Tests réalisés</span></div>
          </div>
          <blockquote className={styles.bio}>
            <p>« Je te loue de ce que je suis une créature si merveilleuse. Tes œuvres sont admirables. »</p>
            <cite>Psaume 139:14</cite>
          </blockquote>
        </div>
      </header>

      {visibleStories.length ? (
        <section className={styles.storySection} aria-label="Mes outils">
          <div className={styles.stories}>
            {visibleStories.map((story) => story.links ? (
              <Link
                className={`${styles.story} ${styles[`story_${story.status}`]}`}
                key={story.key}
                href="/etudiant/ressources"
                aria-label="Ouvrir la bibliothèque de ressources"
              >
                <span className={styles.storyRing} data-story-key={story.key}>
                  <span className={styles.storyInner}><Image src={story.image} alt="" fill sizes="112px" /></span>
                  <span className={styles.storyBadge}><Plus /></span>
                </span>
                <strong>{story.name}</strong>
              </Link>
            ) : (
              <Link
                className={`${styles.story} ${styles[`story_${story.status}`]}`}
                href={story.href}
                key={story.key}
                target={story.external ? "_blank" : undefined}
                rel={story.external ? "noreferrer" : undefined}
                onClick={story.dismissOnOpen ? () => setHiddenStoryKeys((current) => new Set(current).add(story.key)) : undefined}
                aria-label={`${story.status === "completed" ? "Consulter" : "Ouvrir"} ${story.name}`}
              >
                <span className={styles.storyRing} data-story-key={story.key}>
                  <span className={styles.storyInner}><Image src={story.image} alt="" fill sizes="112px" /></span>
                  {story.status === "completed" ? <span className={styles.storyBadge}><Check /></span> : null}
                  {story.status === "not-started" ? <span className={styles.storyBadge}><Plus /></span> : null}
                </span>
                <strong>{story.name}</strong>
              </Link>
            ))}
          </div>
          {measurableStories.length > 0 && remainingStoryCount > 0 && nextStory ? (
            <button
              type="button"
              className={styles.discoveryProgress}
              onClick={openUpcoming}
              aria-label={`Continuer avec ${nextStory.name}. ${completedStoryCount} outils terminés sur ${measurableStories.length}`}
            >
              <span className={styles.discoveryMark} aria-hidden="true">✦</span>
              <div className={styles.discoveryCopy}>
                <strong>Continue à te découvrir</strong>
                <span>Il te reste {remainingStoryCount} outil{remainingStoryCount > 1 ? "s" : ""} à explorer.</span>
              </div>
              <div className={styles.progressTrack} aria-hidden="true"><span style={{ width: `${completedStoryCount / measurableStories.length * 100}%` }} /></div>
              <strong className={styles.progressCount}>{completedStoryCount} / {measurableStories.length}</strong>
            </button>
          ) : null}
        </section>
      ) : null}

      <section ref={feedRef} className={styles.feed} aria-label="Publications de mon identité">
        <div className={styles.tabs}>
          <h2 className={`${styles.singleTab} ${styles.activeTab}`}>
            <Grid3X3 /> Mes résultats
          </h2>
        </div>
        <p className={styles.publicationCount} aria-live="polite">{visibleFeed.length} {publicationLabel}</p>

        {visibleFeed.length ? (
          <div className={styles.grid}>{visibleFeed.map((item) => item.type === "todo" ? (
            <TodoPost
              item={item.todo}
              key={item.key}
              onOpen={() => setHiddenTodoKeys((current) => new Set(current).add(item.key))}
            />
          ) : (
            <ResultPost key={item.key} result={item.result} firstName={firstName} toolArtwork={props.toolArtwork} apestHref={props.userId === "preview-user" ? "/preview/sensibilites-ministerielles-v2" : undefined} />
          ))}</div>
        ) : (
          <div className={styles.empty}>
            <span><BookOpen /></span>
            <div><strong>Ta collection commence ici</strong><p>Les outils à découvrir et les résultats publiés apparaîtront ici dès qu’ils seront disponibles.</p></div>
          </div>
        )}
      </section>
    </div>
  );
}
