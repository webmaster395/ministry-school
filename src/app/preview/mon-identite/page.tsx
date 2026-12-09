import { notFound } from "next/navigation";
import IdentityExperience, { type IdentityFeedItem, type IdentityStoryItem } from "@/app/etudiant/identite/IdentityExperience";

const stories: IdentityStoryItem[] = [
  { key: "mapp", name: "Profil MAPP", category: "Identité", href: "#", image: "/identity/stories/identity-v2.webp", status: "completed", measurable: true },
  { key: "heroes", name: "Test des héros", category: "Identité", href: "#", image: "/identity/stories/identity.webp", status: "completed", measurable: true },
  { key: "generopoly", name: "Généropoly", category: "Finance", href: "#", image: "/identity/stories/finance-v2.webp", status: "available", measurable: false },
  { key: "ma-generosite", name: "Ma générosité", category: "Finance", href: "#", image: "/identity/stories/finance-v2.webp", status: "available", measurable: false },
  { key: "fruit", name: "Fruit de l’Esprit", category: "Identité", href: "#", image: "/apps/grace-identity/fruit-spirit-blue-violet-grape-post-v26.png", status: "completed", measurable: true },
  { key: "gifts", name: "Dons spirituels", category: "Identité", href: "#", image: "/identity/posts/dons-spirituels.webp", status: "completed", measurable: true },
  { key: "skills", name: "Compétences naturelles", category: "Identité", href: "#", image: "/identity/posts/competences-naturelles.webp", status: "completed", measurable: true },
];

export default async function IdentityPreviewPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  if (process.env.VERCEL_ENV === "production") notFound();
  const { state } = await searchParams;
  const results = state === "empty" ? [] : [
    { kind: "heroes-motors" as const, completedAt: "2026-12-01T12:00:00Z" },
    { kind: "mapp" as const, completedAt: "2026-11-06T12:00:00Z", attemptId: "preview-conquerant", primaryCode: "D", secondaryCode: "I" },
    { kind: "mapp" as const, completedAt: "2026-11-05T12:00:00Z", attemptId: "preview-analyste", primaryCode: "C", secondaryCode: "S" },
    { kind: "apest" as const, completedAt: "2026-12-09T12:00:00Z", primaryCode: "A", secondaryCode: "T", primaryCodes: ["A"], secondaryCodes: ["T"], results: { scores: { A: 44, P: 28, E: 10, S: 7, T: 37 }, scoreUnit: "raw", dominantCodes: ["A"], secondaryCodes: ["T"] } },
    { kind: "fruit" as const, completedAt: "2026-11-05T12:00:00Z" },
    { kind: "skills" as const, completedAt: "2026-11-04T12:00:00Z" },
    { kind: "gifts" as const, completedAt: "2026-11-03T12:00:00Z" },
    { kind: "life-line" as const, completedAt: "2026-11-02T12:00:00Z" },
  ];
  const feed: IdentityFeedItem[] = results.map((result, index) => ({ type: "result" as const, key: `result-${result.kind}-${index}-${result.completedAt}`, result }));
  return <div style={{ minHeight: "100vh", background: "var(--background)" }}><IdentityExperience userId="preview-user" fullName="Rose-Alice T." status="Aimée" avatarUrl={null} studentCount={409} months={4} completedTests={results.length} stories={stories} feed={feed} /></div>;
}
