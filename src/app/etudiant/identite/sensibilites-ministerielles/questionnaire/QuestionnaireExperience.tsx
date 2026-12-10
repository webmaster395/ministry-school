"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, LoaderCircle } from "lucide-react";
import type { PublicApestQuestion } from "@/lib/apest/questionnaire-public";

type Attempt = {
  attemptId: string;
  status: string;
  answerCount: number;
  question: PublicApestQuestion | null;
};

export default function QuestionnaireExperience() {
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [busyAnswer, setBusyAnswer] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/student/apest/questionnaire", { method: "POST" })
      .then(async (response) => ({ response, data: await response.json().catch(() => ({})) }))
      .then(({ response, data }) => {
        if (!active) return;
        if (!response.ok) setError(data.error ?? "Le questionnaire ne peut pas être chargé.");
        else setAttempt(data as Attempt);
      });
    return () => { active = false; };
  }, []);

  async function answer(answerId: number) {
    if (!attempt?.question || busyAnswer !== null) return;
    setBusyAnswer(answerId);
    setError("");
    const response = await fetch("/api/student/apest/questionnaire/answer", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        attemptId: attempt.attemptId,
        questionNumber: attempt.question.number,
        answerId,
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setBusyAnswer(null);
      setError(data.error ?? "La réponse n’a pas pu être enregistrée.");
      return;
    }
    setAttempt((current) => current ? { ...current, ...data } : current);
    setBusyAnswer(null);
  }

  if (error && !attempt) return <LockedMessage message={error} />;
  if (!attempt) return <main className="flex min-h-screen items-center justify-center bg-[#f7f5ef] text-[#22302e]"><LoaderCircle className="animate-spin" aria-label="Chargement du questionnaire" /></main>;
  if (attempt.status === "awaiting_scoring" || !attempt.question) return <main className="min-h-screen bg-[#f7f5ef] px-5 py-12 text-[#22302e]">
    <div className="mx-auto max-w-3xl"><Link href="/etudiant/identite" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold"><ArrowLeft size={17} /> Retour à Qui je suis</Link><section className="mt-14 border-t border-[#d9d4c8] pt-14"><Check size={34} /><p className="mt-8 text-xs font-bold uppercase tracking-[.22em] text-[#66716f]">50 réponses enregistrées</p><h1 className="mt-4 font-title text-4xl leading-tight sm:text-6xl">Ton questionnaire est terminé.</h1><p className="mt-6 max-w-xl text-lg leading-8 text-[#596462]">Tes réponses sont conservées. La restitution sera calculée uniquement avec la grille officielle 5Q, après sa validation.</p></section></div>
  </main>;

  const question = attempt.question;
  const globalProgress = Math.round((attempt.answerCount / 50) * 100);
  const sectionProgress = Math.round(((question.section.questionInSection - 1) / 10) * 100);
  return <main className="min-h-screen bg-[#f7f5ef] px-5 py-6 text-[#22302e] sm:px-8 sm:py-10">
    <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-4xl flex-col">
      <header>
        <div className="flex items-center justify-between gap-5"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#66716f]">Section {question.section.number}/5 · {question.section.name}</p><p className="text-sm font-bold">{question.number}/50</p></div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#dedbd2]" aria-label={`Progression globale ${globalProgress} %`}><div className="h-full rounded-full bg-[#22302e] transition-all" style={{ width: `${globalProgress}%` }} /></div>
        <div className="mt-3 flex items-center justify-between gap-5 text-xs text-[#77817f]"><span>Progression de la section</span><span>{question.section.questionInSection}/10</span></div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#e6e2da]"><div className="h-full bg-[#9a6f42] transition-all" style={{ width: `${sectionProgress}%` }} /></div>
      </header>

      <section className="flex flex-1 flex-col justify-center py-12 sm:py-16">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#77817f]">Question {question.number}</p>
        <h1 className="mt-4 max-w-3xl font-title text-4xl leading-[1.08] sm:text-5xl">{question.prompt}</h1>
        <div className="mt-10 grid gap-4">
          {question.answers.map((option, index) => <button key={option.id} type="button" disabled={busyAnswer !== null} onClick={() => answer(option.id)} className="group flex min-h-[112px] items-center gap-5 rounded-[22px] border border-[#d5d0c4] bg-[#fffdf8] p-5 text-left text-lg font-semibold leading-7 transition hover:-translate-y-0.5 hover:border-[#22302e] hover:bg-white disabled:transform-none disabled:opacity-65 sm:p-7 sm:text-xl">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#c8c3b8] text-sm font-bold">{String.fromCharCode(65 + index)}</span>
            <span className="flex-1">{option.text}</span>
            {busyAnswer === option.id ? <LoaderCircle size={20} className="animate-spin" /> : null}
          </button>)}
        </div>
        {error ? <p role="alert" className="mt-5 text-sm font-semibold text-red-700">{error}</p> : null}
      </section>
      <p className="pb-3 text-center text-xs leading-5 text-[#77817f]">Chaque choix est enregistré immédiatement et ne pourra plus être modifié.</p>
    </div>
  </main>;
}
function LockedMessage({ message }: { message: string }) {
  return <main className="min-h-screen bg-[#f7f5ef] px-5 py-12 text-[#22302e]"><div className="mx-auto max-w-3xl"><Link href="/etudiant/identite/sensibilites-ministerielles" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold"><ArrowLeft size={17} /> Retour</Link><section className="mt-14 border-t border-[#d9d4c8] pt-14"><h1 className="font-title text-4xl sm:text-6xl">Le questionnaire n’est pas encore ouvert.</h1><p className="mt-6 max-w-xl text-lg leading-8 text-[#596462]">{message}</p></section></div></main>;
}
