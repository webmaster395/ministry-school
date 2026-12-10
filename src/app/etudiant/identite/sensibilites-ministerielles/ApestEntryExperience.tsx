"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3 } from "lucide-react";
import { APEST_CODES, APEST_PROFILES, type ApestCode } from "@/lib/apest/config";
import type { StudentApestJourneyState } from "@/lib/apest/student";

type Props = {
  pendingDeclaration: StudentApestJourneyState["pendingDeclaration"];
};

const emptyScores = Object.fromEntries(APEST_CODES.map((code) => [code, ""])) as Record<ApestCode, string>;

export default function ApestEntryExperience({ pendingDeclaration }: Props) {
  const [mode, setMode] = useState<"choice" | "scores">("choice");
  const [scores, setScores] = useState(emptyScores);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(Boolean(pendingDeclaration));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/student/apest/results", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        scores: Object.fromEntries(APEST_CODES.map((code) => [code, Number(scores[code])])),
      }),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError(data.error ?? "L’enregistrement de tes résultats a échoué.");
      return;
    }
    setSubmitted(true);
  }

  if (submitted) {
    return <main className="min-h-screen bg-[#f7f5ef] px-5 py-10 text-[#22302e] sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <Link href="/etudiant/identite" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold"><ArrowLeft size={17} /> Retour à Qui je suis</Link>
        <section className="mt-12 border-t border-[#d9d4c8] pt-12 sm:mt-16 sm:pt-16">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#22302e] text-[#fffaf0]"><Clock3 size={24} /></div>
          <p className="mt-8 text-xs font-bold uppercase tracking-[.22em] text-[#66716f]">Résultats enregistrés</p>
          <h1 className="mt-4 max-w-2xl font-title text-4xl leading-[1.05] sm:text-6xl">Ta restitution est en préparation.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-[#596462]">L’administration va vérifier les scores que tu as renseignés. Dès leur validation, ton visuel personnalisé et ta restitution APEST apparaîtront automatiquement dans Qui je suis.</p>
        </section>
      </div>
    </main>;
  }

  return <main className="min-h-screen bg-[#f7f5ef] px-5 py-8 text-[#22302e] sm:px-8 sm:py-12">
    <div className="mx-auto max-w-6xl">
      <Link href="/etudiant/identite" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold"><ArrowLeft size={17} /> Retour à Qui je suis</Link>
      <header className="mt-8 max-w-4xl border-t border-[#d9d4c8] pt-10 sm:mt-12 sm:pt-14">
        <p className="text-xs font-bold uppercase tracking-[.24em] text-[#66716f]">Sensibilités ministérielles</p>
        <h1 className="mt-4 font-title text-4xl leading-[1.02] sm:text-6xl lg:text-7xl">Découvre ton profil APEST.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[#596462]">Choisis le parcours qui correspond à ta situation. Si tu as déjà passé le test, tes cinq scores suffisent pour préparer ta restitution.</p>
      </header>

      {mode === "choice" ? <section className="mt-12 grid gap-px overflow-hidden rounded-[28px] border border-[#d9d4c8] bg-[#d9d4c8] md:grid-cols-2 sm:mt-16">
        <button type="button" onClick={() => setMode("scores")} className="group min-h-[310px] bg-[#fffdf8] p-8 text-left transition hover:bg-white sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#66716f]">Parcours 1</p>
          <h2 className="mt-8 font-title text-3xl leading-tight sm:text-4xl">Tu as déjà réalisé le test APEST ?</h2>
          <p className="mt-4 max-w-md text-base leading-7 text-[#66716f]">Renseigne tes cinq scores pour accéder à ta restitution personnalisée et découvrir tes sensibilités ministérielles.</p>
          <span className="mt-10 inline-flex items-center gap-2 text-sm font-bold">Renseigner mes résultats <ArrowRight size={17} className="transition group-hover:translate-x-1" /></span>
        </button>
        <div className="min-h-[310px] bg-[#fffdf8] p-8 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#66716f]">Parcours 2</p>
          <h2 className="mt-8 font-title text-3xl leading-tight sm:text-4xl">Tu n’as pas encore réalisé le test APEST ?</h2>
          <p className="mt-4 max-w-md text-base leading-7 text-[#66716f]">Réalise le test directement sur la plateforme officielle de 5Q Central.</p>
          <p className="mt-4 max-w-md text-sm leading-6 text-[#66716f]">L’achat du test est désormais à ta charge. Les tests financés par Ministry School dans le cadre de notre partenariat avec 5Q étaient exclusivement disponibles lors de la session du 5 décembre 2026. Cette offre n’est malheureusement plus disponible.</p>
          <a href="https://www.5qcentral.com/" target="_blank" rel="noopener noreferrer" className="mt-10 inline-flex min-h-11 items-center rounded-full bg-[#22302e] px-5 text-sm font-bold text-[#fffaf0] transition hover:bg-[#334441] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#22302e]">Réaliser le test APEST</a>
        </div>
      </section> : <section className="mt-12 max-w-4xl sm:mt-16">
        <button type="button" onClick={() => setMode("choice")} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold"><ArrowLeft size={17} /> Choisir un autre parcours</button>
        <form onSubmit={submit} className="mt-6 rounded-[28px] border border-[#d9d4c8] bg-[#fffdf8] p-6 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[.22em] text-[#66716f]">Mes scores existants</p>
          <h2 className="mt-3 font-title text-3xl sm:text-4xl">Renseigne tes cinq résultats sur 50.</h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#66716f]">Chaque score est indépendant. Il doit être compris entre 0 et 50. Aucune conversion ni aucun recalcul ne sera appliqué.</p>
          <div className="mt-9 divide-y divide-[#e3ded3] border-y border-[#e3ded3]">
            {APEST_CODES.map((code) => <label key={code} className="flex min-h-[82px] items-center justify-between gap-5 py-4">
              <span><span className="block text-base font-bold">{APEST_PROFILES[code].label}</span><span className="mt-1 block text-sm text-[#76807e]">Code {code}</span></span>
              <span className="flex items-center gap-2"><input required inputMode="decimal" min="0" max="50" step="0.01" value={scores[code]} onChange={(event) => setScores((current) => ({ ...current, [code]: event.target.value }))} className="h-12 w-24 rounded-xl border border-[#cfc9bc] bg-white px-3 text-right text-lg font-bold outline-none focus:border-[#22302e]" aria-label={`Score ${APEST_PROFILES[code].label} sur 50`} /><span className="text-sm font-semibold text-[#66716f]">/50</span></span>
            </label>)}
          </div>
          {error ? <p role="alert" className="mt-5 text-sm font-semibold text-red-700">{error}</p> : null}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex max-w-lg items-start gap-2 text-sm leading-6 text-[#66716f]"><Check size={17} className="mt-1 shrink-0" /> Tes scores seront rattachés uniquement à ton compte et soumis à validation.</p>
            <button type="submit" disabled={busy} className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#22302e] px-7 text-sm font-bold text-[#fffaf0] disabled:opacity-60">{busy ? "Enregistrement…" : "Enregistrer mes résultats"}</button>
          </div>
        </form>
      </section>}
    </div>
  </main>;
}
