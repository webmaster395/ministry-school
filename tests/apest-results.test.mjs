import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { APEST_CODES, APEST_EDITORIAL, APEST_PROFILES, rankApestScores } from "../src/lib/apest/config.ts";
import { APEST_PRIVACY_MINIMUM, computeApestAnalytics, EMPTY_APEST_FILTERS, filterApestResults, summarizeApestResults } from "../src/lib/apest/analytics.ts";
import { createApestCsv, createApestXlsx } from "../src/lib/apest/export.ts";
import { matchApestParticipant, normalizeApestText } from "../src/lib/apest/matching.ts";
import { parseApestRows, readApestWorkbook, suggestApestColumnMapping } from "../src/lib/apest/import.ts";
import { parseManualApestInput } from "../src/lib/apest/manual.ts";
import { APEST_COMBINATIONS, APEST_REPORT_PROFILES, getApestCombination, validateApestCombinationCoverage } from "../src/lib/apest/report-content.ts";
import { FIVEQ_COMBINATION_TRANSLATIONS, FIVEQ_ORIGINAL_CONTENT, FIVEQ_PROFILE_TRANSLATIONS, getFiveQOriginalCombination, getFiveQOriginalProfile } from "../src/lib/apest/fiveq-content.ts";

const students = [
  { id: "camille", fullName: "Camille D’Arc", email: "camille@ministry.test" },
  { id: "marie-1", fullName: "Marie Claire Dupont", email: "marie@ministry.test" },
  { id: "marie-2", fullName: "Marie-Claire Dupont", email: "mc.dupont@ministry.test" },
  { id: "joelle", fullName: "Joëlle Adedze", email: "joelle@ministry.test" },
];

test("l’adresse e-mail identique et l’identité cohérente produisent une association automatique", () => {
  const match = matchApestParticipant({ name: "D ARC Camille", email: "CAMILLE@MINISTRY.TEST" }, students);
  assert.equal(match.status, "automatic");
  assert.equal(match.userId, "camille");
});

test("un nom identique avec une adresse différente reste soumis à validation", () => {
  const match = matchApestParticipant({ name: "ADEDZE Joelle", email: "autre@example.test" }, students);
  assert.equal(match.status, "review");
  assert.deepEqual(match.suggestions, ["joelle"]);
  assert.equal(match.userId, null);
});

test("les accents, majuscules, espaces et traits d’union sont normalisés", () => {
  assert.equal(normalizeApestText("  Marie-Claire  DÜPONT "), "marie claire dupont");
  assert.equal(normalizeApestText("Marie Claire Dupont"), "marie claire dupont");
});

test("une homonymie ne produit jamais d’association automatique", () => {
  const match = matchApestParticipant({ name: "DUPONT Marie Claire", email: "inconnue@example.test" }, students);
  assert.equal(match.status, "review");
  assert.equal(match.userId, null);
  assert.equal(match.suggestions.length, 2);
});

test("un résultat sans compte correspondant reste conservable sans association", () => {
  const match = matchApestParticipant({ name: "Personne Introuvable", email: "introuvable@example.test" }, students);
  assert.equal(match.status, "unmatched");
  assert.equal(match.userId, null);
});

test("une égalité conserve toutes les sensibilités ex æquo", () => {
  const ranking = rankApestScores({ A: 34, P: 34, E: 31, S: 31, T: 20 });
  assert.deepEqual(ranking.dominant, ["A", "P"]);
  assert.deepEqual(ranking.secondary, ["E", "S"]);
});

test("les cinq déclinaisons utilisent chacune la palette, le pictogramme et le visuel de restitution officiels", () => {
  for (const dominant of APEST_CODES) {
    const scores = Object.fromEntries(APEST_CODES.map((code) => [code, code === dominant ? 40 : 10]));
    assert.deepEqual(rankApestScores(scores).dominant, [dominant]);
    assert.match(APEST_PROFILES[dominant].color, /^#[0-9a-f]{6}$/i);
    assert.match(APEST_PROFILES[dominant].icon, /^\/pictos\/.+\.png$/);
    assert.match(APEST_PROFILES[dominant].resultArtwork, /^\/ministeres\/apest-result-.+\.png$/);
    const artwork = readFileSync(`public${APEST_PROFILES[dominant].resultArtwork}`);
    assert.equal(artwork.readUInt32BE(16), 1120);
    assert.equal(artwork.readUInt32BE(20), 1400);
  }
});

test("la restitution enrichie conserve les contenus APEST et suit le parcours éditorial demandé", () => {
  for (const code of APEST_CODES) {
    const profile = APEST_PROFILES[code];
    const report = APEST_REPORT_PROFILES[code];
    assert.ok(profile.description.length > 0);
    assert.ok(profile.strengths.length > 0);
    assert.ok(profile.watchPoints.length > 0);
    assert.ok(profile.recognitionSigns.length > 0);
    assert.ok(profile.christAsModel.description.length > 0);
    assert.ok(profile.multiplication.description.length > 0);
    assert.equal(report.keywords.length, 10);
    assert.ok(report.overview.length >= 2);
    assert.ok(report.blindSpots.length >= 4);
    assert.ok(report.imbalance.individual.signs.length >= 3);
    assert.ok(report.imbalance.community.consequences.length >= 3);
    assert.equal(report.imbalance.rebalancing.length, 4);
    assert.deepEqual(new Set(report.imbalance.rebalancing.map((item) => item.code)), new Set(APEST_CODES.filter((other) => other !== code)));

    const fiveQ = FIVEQ_PROFILE_TRANSLATIONS[code];
    const original = getFiveQOriginalProfile(code);
    assert.ok(fiveQ.snapshot.length > 50);
    assert.ok(fiveQ.overview.length >= 3);
    assert.ok(fiveQ.blindSpots.points.length >= 7);
    assert.equal(fiveQ.functions.length, 5);
    assert.ok(original.snapshot.description.length > 50);
  }

  const source = readFileSync("src/app/etudiant/identite/sensibilites-ministerielles/ResultExperience.tsx", "utf8");
  const headings = ["Mon profil APEST", "Mes cinq sensibilités ministérielles", "Les risques de déséquilibre", "La complémentarité de mes deux sensibilités", "Jésus, le modèle des cinq sensibilités", "Grandir dans mon appel"];
  for (const heading of headings) {
    assert.ok(source.includes(heading), `${heading} doit apparaître dans la restitution`);
  }
  assert.match(APEST_EDITORIAL.adaptedSource, /Douglas Witherup/);
  assert.match(source, /Ma sensibilité \{rank\}/);
  assert.match(source, /Scores APEST sur 50/);
  assert.match(readFileSync("src/lib/apest/report-content.ts", "utf8"), /publiés en traduction française avec l’autorisation/);
  assert.match(source, /Source : \{FIVEQ_SOURCE_LABEL\}/);
  assert.doesNotMatch(source, /sourcePages|contentType|sourceRef/);
  assert.doesNotMatch(source, /[–—]/);
});

test("les vingt combinaisons ordonnées disposent chacune d’une restitution spécifique", () => {
  assert.equal(Object.keys(APEST_COMBINATIONS).length, 20);
  assert.equal(Object.keys(FIVEQ_COMBINATION_TRANSLATIONS).length, 20);
  assert.equal(Object.keys(FIVEQ_ORIGINAL_CONTENT.combinations).length, 20);
  assert.equal(validateApestCombinationCoverage(), true);
  for (const dominant of APEST_CODES) {
    for (const secondary of APEST_CODES) {
      if (dominant === secondary) continue;
      const combination = getApestCombination(dominant, secondary);
      assert.ok(combination, `${dominant}_${secondary} doit exister`);
      assert.equal(combination.dominant, dominant);
      assert.equal(combination.secondary, secondary);
      assert.ok(combination.description.length >= 2);
      assert.equal(combination.contributions.length, 3);
      assert.equal(combination.tensions.length, 3);
      assert.equal(combination.growthQuestions.length, 3);
      const fiveQ = FIVEQ_COMBINATION_TRANSLATIONS[`${dominant}_${secondary}`];
      const original = getFiveQOriginalCombination(dominant, secondary);
      assert.ok(fiveQ.snapshot.length > 50);
      assert.ok(fiveQ.description.length >= 2);
      assert.ok(original?.snapshot.description.length > 50);
    }
  }
});

test("l’import CSV conserve les cinq scores d’origine et produit une empreinte stable", () => {
  const csv = Buffer.from("Name,Email,A,P,E,S,T\nADEDZE Joëlle,adedze@example.test,22,34,18,18,34\n", "utf8");
  const table = readApestWorkbook(csv, "resultats.csv");
  const parsed = parseApestRows(table, suggestApestColumnMapping(table.headers));
  assert.equal(parsed.rows.length, 1);
  assert.deepEqual(parsed.rows[0].scores, { A: 22, P: 34, E: 18, S: 18, T: 34 });
  assert.equal(parsed.rows[0].scoreUnit, "raw");
  assert.equal(parsed.rows[0].testDate, null);
  assert.equal(parsed.rows[0].fingerprint.length, 64);
});

test("l’import CSV refuse un score vide au lieu de le convertir en zéro", () => {
  const table = readApestWorkbook(Buffer.from("Name,Email,A,P,E,S,T\nCamille Test,camille@example.test,,28,10,7,37\n"), "resultats.csv");
  const parsed = parseApestRows(table, suggestApestColumnMapping(table.headers));
  assert.equal(parsed.rows.length, 0);
  assert.deepEqual(parsed.errors, [{ row: 2, message: "SCORE_A_INVALIDE" }]);
});

test("l’import XLSX lit la première feuille sans convertir les scores en pourcentages", () => {
  const workbook = `<?xml version="1.0"?><workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Résultats" sheetId="1" r:id="rId1"/></sheets></workbook>`;
  const relationships = `<?xml version="1.0"?><Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>`;
  const sheet = `<?xml version="1.0"?><worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Name</t></is></c><c r="B1" t="inlineStr"><is><t>Email</t></is></c><c r="C1" t="inlineStr"><is><t>A</t></is></c><c r="D1" t="inlineStr"><is><t>P</t></is></c><c r="E1" t="inlineStr"><is><t>E</t></is></c><c r="F1" t="inlineStr"><is><t>S</t></is></c><c r="G1" t="inlineStr"><is><t>T</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>Camille Test</t></is></c><c r="B2" t="inlineStr"><is><t>camille@example.test</t></is></c><c r="C2"><v>29</v></c><c r="D2"><v>27</v></c><c r="E2"><v>23</v></c><c r="F2"><v>22</v></c><c r="G2"><v>25</v></c></row></sheetData></worksheet>`;
  const archive = zipSync({
    "xl/workbook.xml": strToU8(workbook),
    "xl/_rels/workbook.xml.rels": strToU8(relationships),
    "xl/worksheets/sheet1.xml": strToU8(sheet),
  });
  const table = readApestWorkbook(Buffer.from(archive), "resultats.xlsx");
  const parsed = parseApestRows(table, suggestApestColumnMapping(table.headers));
  assert.equal(parsed.rows[0].scores.A, 29);
  assert.equal(parsed.rows[0].scoreUnit, "raw");
});

test("la saisie manuelle conserve les scores sur 50 et les ex æquo", () => {
  const parsed = parseManualApestInput({
    firstName: "Rose-Alice",
    lastName: "Test",
    email: "rose@example.test",
    userId: "u1",
    testDate: "2026-12-10",
    scores: { A: 44, P: 28, E: 10, S: 7, T: 44 },
  });
  assert.deepEqual(parsed.scores, { A: 44, P: 28, E: 10, S: 7, T: 44 });
  assert.deepEqual(parsed.ranking.dominant, ["A", "T"]);
  assert.deepEqual(parsed.ranking.secondary, ["P"]);
  assert.equal(parsed.fingerprint.length, 64);
});

test("la saisie manuelle refuse un score supérieur à 50", () => {
  assert.throws(() => parseManualApestInput({
    firstName: "Rose",
    lastName: "Test",
    email: "rose@example.test",
    userId: "u1",
    scores: { A: 51, P: 20, E: 20, S: 20, T: 20 },
  }), /SCORE_A_INVALIDE_50/);
});

test("la correction d’une ancienne source en pourcentage conserve son unité", () => {
  const parsed = parseManualApestInput({
    firstName: "Camille",
    lastName: "Test",
    email: "camille@example.test",
    userId: "u2",
    scoreUnit: "percentage",
    scores: { A: 74, P: 52, E: 89, S: 65, T: 43 },
  });
  assert.equal(parsed.scoreUnit, "percentage");
  assert.equal(parsed.scores.E, 89);
});

test("la lecture étudiante APEST est bornée à auth.uid et à la publication", () => {
  const migration = readFileSync("supabase/migrations/20261209110000_apest_results.sql", "utf8");
  assert.match(migration, /current_user_id uuid := \(select auth\.uid\(\)\)/);
  assert.match(migration, /result\.user_id = current_user_id/);
  assert.match(migration, /result\.publication_status = 'published'/);
  assert.match(migration, /revoke all on public\.apest_results from public, anon, authenticated/);
  assert.match(migration, /grant execute on function public\.student_apest_result\(\) to authenticated/);
});

test("l’administration vérifie le rôle côté serveur sur les imports et mutations", () => {
  for (const path of ["src/app/api/admin/apest/import/route.ts", "src/app/api/admin/apest/results/route.ts"]) {
    const source = readFileSync(path, "utf8");
    assert.match(source, /getViewer\(\)/);
    assert.match(source, /viewer\?\.roles\.superAdmin/);
  }
});

test("le rapprochement APEST inclut les comptes étudiants et administrateurs actifs", () => {
  const adminSource = readFileSync("src/lib/apest/admin.ts", "utf8");
  const resultsRoute = readFileSync("src/app/api/admin/apest/results/route.ts", "utf8");
  assert.match(adminSource, /\.in\("role", \["student", "admin"\]\)/);
  assert.doesNotMatch(adminSource, /\.eq\("role", "student"\)/);
  assert.match(resultsRoute, /\["student", "admin"\]\.includes\(student\.role\)/);
});

test("les résultats non associés affichent séparément prénom, nom et e-mail", () => {
  const source = readFileSync("src/components/apps-studio/ApestResultsManager.tsx", "utf8");
  assert.match(source, />Prénom<\/th>/);
  assert.match(source, />Nom<\/th>/);
  assert.match(source, />E-mail du test<\/th>/);
});

test("la publication groupée ne retient que les associations validées et la dissociation dépublie", () => {
  const source = readFileSync("src/app/api/admin/apest/results/route.ts", "utf8");
  assert.match(source, /in\("match_status", \["automatic", "validated"\]\)/);
  assert.match(source, /publication_status: "draft", published_at: null, published_by: null/);
  assert.match(source, /action: "dissociated"/);
});

test("l’association administrative publie immédiatement le résultat", () => {
  const source = readFileSync("src/app/api/admin/apest/results/route.ts", "utf8");
  assert.match(source, /match_reason: "Association validée manuellement"[\s\S]*publication_status: "published"/);
  assert.match(source, /reason: "validated_association"/);
});

test("la synchronisation APEST historise les choix et protège les modifications volontaires", () => {
  const migration = readFileSync("supabase/migrations/20261210210000_apest_ministry_alignment.sql", "utf8");
  assert.match(migration, /create table if not exists public\.ministry_choice_history/);
  assert.match(migration, /create table if not exists public\.apest_ministry_state/);
  assert.match(migration, /manual_override_at is not null/);
  assert.match(migration, /cardinality\(result_row\.dominant_codes\) > 1/);
  assert.match(migration, /'tie_choice_required'/);
  assert.match(migration, /create trigger process_apest_ministry_result/);
  assert.doesNotMatch(migration, /update public\.apest_results\s+set score_/i);
});

test("Qui je suis n’affiche le post APEST que lorsqu’un résultat existe dans le flux privé", () => {
  const identity = readFileSync("src/app/etudiant/identite/IdentityExperience.tsx", "utf8");
  const identityStyles = readFileSync("src/app/etudiant/identite/identity.module.css", "utf8");
  const identityPage = readFileSync("src/app/etudiant/identite/page.tsx", "utf8");
  assert.match(identity, /if \(result\.kind === "apest"\)/);
  assert.match(identity, /sensibilites-ministerielles/);
  assert.doesNotMatch(identity, /Aucun résultat APEST/);
  const officialPostArtwork = [
    "apest-post-apostolique.png",
    "apest-post-prophetique.png",
    "apest-post-evangeliste.png",
    "apest-post-pastorale.png",
    "apest-post-doctorale.png",
  ];
  for (const fileName of officialPostArtwork) {
    assert.match(identity, new RegExp(`/ministeres/${fileName.replace(".", "\\.")}`));
    const image = readFileSync(`public/ministeres/${fileName}`);
    assert.equal(image.readUInt32BE(16), 1254);
    assert.equal(image.readUInt32BE(20), 1254);
  }
  assert.match(identity, /src=\{apestPostArtwork\[dominant\[0\]\]\}/);
  assert.doesNotMatch(identity, /styles\.apestCopy|styles\.apestIcon|styles\.apestArrow/);
  assert.match(identityStyles, /\.apestArtwork\s*\{[\s\S]*?object-fit:\s*contain/);
  const heroesOrder = identityPage.indexOf('result.kind === "heroes-motors"');
  const apestOrder = identityPage.indexOf('result.kind === "apest"', heroesOrder);
  const mappOrder = identityPage.indexOf('result.kind === "mapp"', apestOrder);
  assert.ok(heroesOrder >= 0 && apestOrder > heroesOrder && mappOrder > apestOrder);
});

const directoryStudents = [
  { id: "u1", fullName: "Anne Test", email: "anne@test.fr", gender: "femme", accountStatus: "active", involvement: "manager", ministryId: "m1", ministryName: "Apôtre", serviceId: "s1", serviceName: "Accueil", groupIds: ["g1", "g2"], groupNames: ["Groupe 1", "Groupe 2"], isMinistryLead: true, isServiceLead: false },
  { id: "u2", fullName: "Paul Test", email: "paul@test.fr", gender: "homme", accountStatus: "active", involvement: "collaborator", ministryId: "m2", ministryName: "Pasteur", serviceId: "s2", serviceName: "Communication", groupIds: ["g1"], groupNames: ["Groupe 1"], isMinistryLead: false, isServiceLead: true },
];

const analyticalResults = [
  { id: "r1", importId: "i1", sourceRow: 2, sourceType: "imported", verificationStatus: "verified", rawName: "Anne Test", firstName: "Anne", lastName: "Test", participantEmail: "anne@test.fr", scores: { A: 40, P: 20, E: 30, S: 10, T: 15 }, scoreUnit: "raw", testDate: "2026-12-01T00:00:00.000Z", dominantCodes: ["A"], secondaryCodes: ["E"], userId: "u1", suggestedUserIds: ["u1"], matchStatus: "validated", matchReason: "Validé", matchConfidence: 1, publicationStatus: "published", createdAt: "2026-12-01T00:00:00.000Z", publishedAt: "2026-12-02T00:00:00.000Z" },
  { id: "r2", importId: "i1", sourceRow: 3, sourceType: "imported", verificationStatus: "verified", rawName: "Paul Test", firstName: "Paul", lastName: "Test", participantEmail: "paul@test.fr", scores: { A: 20, P: 20, E: 10, S: 35, T: 35 }, scoreUnit: "raw", testDate: null, dominantCodes: ["S", "T"], secondaryCodes: ["A", "P"], userId: "u2", suggestedUserIds: ["u2"], matchStatus: "automatic", matchReason: "Automatique", matchConfidence: 1, publicationStatus: "draft", createdAt: "2026-12-01T00:00:00.000Z", publishedAt: null },
  { id: "r3", importId: "i1", sourceRow: 4, sourceType: "imported", verificationStatus: "verified", rawName: "Sans Compte", firstName: "Sans", lastName: "Compte", participantEmail: "sans@test.fr", scores: { A: 10, P: 30, E: 20, S: 15, T: 12 }, scoreUnit: "raw", testDate: null, dominantCodes: ["P"], secondaryCodes: ["E"], userId: null, suggestedUserIds: [], matchStatus: "unmatched", matchReason: "Aucun compte", matchConfidence: null, publicationStatus: "draft", createdAt: "2026-12-01T00:00:00.000Z", publishedAt: null },
];

test("les filtres de groupe ne dupliquent pas une personne appartenant à plusieurs groupes", () => {
  const filtered = filterApestResults(analyticalResults, directoryStudents, { ...EMPTY_APEST_FILTERS, groupId: "g1" }, "all");
  assert.deepEqual(filtered.map((result) => result.id), ["r1", "r2"]);
  assert.equal(new Set(filtered.map((result) => result.id)).size, filtered.length);
});

test("les statistiques incluent les non associés globalement mais pas dans la démographie", () => {
  const analytics = computeApestAnalytics(analyticalResults, directoryStudents, [{ id: "g1", name: "Groupe 1", category: "other" }]);
  assert.equal(analytics.total, 3);
  assert.equal(analytics.unassociated, 1);
  assert.equal(analytics.demographics.reduce((sum, row) => sum + row.count, 0), 2);
  assert.equal(analytics.tieCount, 1);
  assert.equal(analytics.participationRate, 100);
  assert.equal(APEST_PRIVACY_MINIMUM, 5);
});

test("les indicateurs distinguent les résultats des personnes uniques", () => {
  const duplicate = { ...analyticalResults[1], id: "r2-bis" };
  const pendingVerification = { ...analyticalResults[0], id: "r4", userId: "u4", publicationStatus: "draft", verificationStatus: "pending" };
  const summary = summarizeApestResults([...analyticalResults, duplicate, pendingVerification]);
  assert.deepEqual(summary.total, { results: 5, people: 4 });
  assert.deepEqual(summary.published, { results: 1, people: 1 });
  assert.deepEqual(summary.pendingPublication, { results: 2, people: 1 });
  assert.deepEqual(summary.unmatched, { results: 1, people: 1 });
  assert.deepEqual(summary.review, { results: 1, people: 1 });
});

test("les exports neutralisent les formules CSV et produisent un classeur XLSX valide", () => {
  const csv = createApestCsv([["Nom", "Score"], ["=2+2", 12]]);
  assert.match(csv, /'=2\+2/);
  const xlsx = createApestXlsx([["Nom", "Score"], ["Anne", 12]], "Résultats");
  const files = unzipSync(xlsx);
  const sheet = strFromU8(files["xl/worksheets/sheet1.xml"]);
  const workbook = strFromU8(files["xl/workbook.xml"]);
  assert.match(sheet, /Anne/);
  assert.match(sheet, /autoFilter/);
  assert.match(workbook, /calcMode="autoNoTable"/);
});

test("la route d’export vérifie le rôle administrateur côté serveur", () => {
  const source = readFileSync("src/app/api/admin/apest/export/route.ts", "utf8");
  assert.match(source, /getViewer\(\)/);
  assert.match(source, /viewer\?\.roles\.superAdmin/);
  assert.match(source, /cache-control": "no-store"/);
});
