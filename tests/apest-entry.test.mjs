import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const entryPath = "src/app/etudiant/identite/sensibilites-ministerielles/ApestEntryExperience.tsx";
const entry = readFileSync(entryPath, "utf8");

test("le parcours APEST conserve la saisie manuelle et oriente le nouveau test vers 5Q Central", () => {
  assert.match(entry, /Tu as déjà réalisé le test APEST/);
  assert.match(entry, /Renseigner mes résultats/);
  assert.match(entry, /Tu n’as pas encore réalisé le test APEST/);
  assert.match(entry, /Réalise le test directement sur la plateforme officielle de 5Q Central/);
  assert.match(entry, /session du 5 décembre 2026/);
  assert.match(entry, /href="https:\/\/www\.5qcentral\.com\/"/);
  assert.match(entry, /Réaliser le test APEST/);
  assert.doesNotMatch(entry, /Faire le test/);
  assert.doesNotMatch(entry, /questionnaire de 50 questions/);
});

test("le questionnaire APEST intégré et son moteur ne font plus partie de l’application", () => {
  const removedPaths = [
    "src/lib/apest/questionnaire.ts",
    "src/lib/apest/questionnaire-public.ts",
    "src/lib/apest/scoring/engine.ts",
    "src/app/api/student/apest/questionnaire/route.ts",
    "src/app/api/student/apest/questionnaire/answer/route.ts",
    "src/app/etudiant/identite/sensibilites-ministerielles/questionnaire/page.tsx",
  ];
  for (const path of removedPaths) assert.equal(existsSync(path), false, `${path} doit être retiré`);

  const migration = readFileSync("supabase/migrations/20261210190000_remove_apest_questionnaire.sql", "utf8");
  assert.match(migration, /drop table if exists public\.apest_questionnaire_answers/);
  assert.match(migration, /drop table if exists public\.apest_questionnaire_attempts/);
  assert.doesNotMatch(migration, /delete from public\.apest_results/i);
  assert.doesNotMatch(migration, /truncate/i);
});
