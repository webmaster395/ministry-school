import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/app/etudiant/identite/page.tsx", import.meta.url), "utf8");

test("Qui je suis affiche la sensibilité choisie dans Mon ministère", () => {
  assert.match(page, /apotre: "Apostolique"/);
  assert.match(page, /prophete: "Prophétique"/);
  assert.match(page, /evangeliste: "Évangéliste"/);
  assert.match(page, /pasteur: "Pastorale"/);
  assert.match(page, /docteur: "Doctorale"/);
  assert.match(page, /selectedMinistryLabel\(viewer\.ministrySlug\) \?\? accountStatus\(dashboard\.profile\.gender\)/);
  assert.doesNotMatch(page, /apotre: "Apôtre"|prophete: "Prophète"|pasteur: "Pasteur"|docteur: "Enseignant"/);
});
