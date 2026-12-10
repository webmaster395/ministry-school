import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const questionnairePath = new URL("../src/lib/apest/questionnaire.ts", import.meta.url);
const scoringPath = new URL("../src/lib/apest/scoring/engine.ts", import.meta.url);

test("le questionnaire APEST contient cinq sections, cinquante questions et cent propositions", async () => {
  const source = await readFile(questionnairePath, "utf8");
  const sectionIds = [...source.matchAll(/^    id: (389|390|391|392|393),$/gm)].map((match) => Number(match[1]));
  const questionIds = [...source.matchAll(/^      \[(26|27)\d{2}, /gm)].map((match) => match[0]);
  const answerIds = [...source.matchAll(/\[12\d{3}, "[^"]+", "[^"]+", "[APEST]"\]/g)];

  assert.deepEqual(sectionIds, [389, 390, 391, 392, 393]);
  assert.equal(questionIds.length, 50);
  assert.equal(answerIds.length, 100);
  assert.match(source, /questions\(1,/);
  assert.match(source, /questions\(11,/);
  assert.match(source, /questions\(21,/);
  assert.match(source, /questions\(31,/);
  assert.match(source, /questions\(41,/);
});
test("les questions 22 et 30 conservent leurs deux propositions de même sensibilité", async () => {
  const source = await readFile(questionnairePath, "utf8");
  const q22 = source.match(/\[2709,[^\n]+/g)?.[0] ?? "";
  const q30 = source.match(/\[2717,[^\n]+/g)?.[0] ?? "";
  assert.equal((q22.match(/, "S"\]/g) ?? []).length, 2);
  assert.equal((q30.match(/, "E"\]/g) ?? []).length, 2);
});

test("aucun barème alternatif n'est fourni", async () => {
  const source = await readFile(scoringPath, "utf8");
  assert.match(source, /awaiting_official_5q_grid/);
  assert.match(source, /OfficialApestGridMissingError/);
  assert.doesNotMatch(source, /2\.5|equal.weight|fallback/i);
});
