import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const experience = fs.readFileSync(
  new URL("../src/app/etudiant/identite/sensibilites-ministerielles/ResultExperience.tsx", import.meta.url),
  "utf8",
);
const styles = fs.readFileSync(
  new URL("../src/app/etudiant/identite/sensibilites-ministerielles/result.module.css", import.meta.url),
  "utf8",
);

test("la restitution APEST est répartie dans cinq onglets accessibles", () => {
  const labels = [
    "Mes résultats",
    "Mon profil",
    "Ma combinaison",
    "Mes déséquilibres",
    "Mon développement",
  ];

  assert.match(experience, /useState<ReportTab>\("results"\)/);
  assert.match(experience, /role="tablist"/);
  assert.match(experience, /role="tab"/);
  assert.match(experience, /role="tabpanel"/);
  assert.match(experience, /aria-selected=\{activeTab === tab\.id\}/);

  let previousIndex = -1;
  for (const label of labels) {
    const index = experience.indexOf(`label: "${label}"`);
    assert.ok(index > previousIndex, `${label} doit apparaître dans le bon ordre`);
    previousIndex = index;
  }
});

test("la navigation reste accessible au défilement et devient horizontale sur mobile", () => {
  assert.match(styles, /\.tabBar\s*\{[\s\S]*?position:\s*sticky/);
  assert.match(styles, /\.tabBar\s*>\s*div\s*\{[\s\S]*?overflow-x:\s*auto/);
  assert.match(styles, /@media \(max-width: 620px\)[\s\S]*?\.tabButton\s*\{[\s\S]*?flex:\s*0 0 auto/);
});

test("Mes résultats conserve les scores d'origine et utilise un radar", () => {
  assert.match(experience, /<svg className=\{styles\.radarChart\}/);
  assert.match(experience, /maximum = unit === "percentage" \? 100 : 50/);
  assert.match(experience, /scoreWidth\(score, unit\)/);
  assert.match(experience, /formatScore\(score, unit\)/);
  assert.doesNotMatch(
    experience,
    /Les scores sont présentés dans l’unité du test d’origine et classés du plus élevé au plus faible\./,
  );
});

test("les contenus existants restent répartis sans être supprimés", () => {
  assert.match(experience, /<ProfilePortrait code=\{dominantCode\} rank="dominante"/);
  assert.match(experience, /<ProfilePortrait code=\{secondaryCode\} rank="secondaire"/);
  assert.match(experience, /<ProfileImbalances code=\{dominantCode\}/);
  assert.match(experience, /<ProfileImbalances code=\{secondaryCode\}/);
  assert.match(experience, /<CombinationSection combination=\{combination\}/);
  assert.match(experience, /<JesusSection dominant=\{dominantCode\}/);
  assert.match(experience, /<GrowthSection dominant=\{dominantCode\}/);
  assert.match(experience, /<ReportFooter backHref=\{backHref\}/);
});
