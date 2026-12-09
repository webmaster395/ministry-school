export type ApestStudentAccount = { id: string; fullName: string; email: string };

export type ApestMatch = {
  status: "automatic" | "review" | "unmatched";
  userId: string | null;
  suggestions: string[];
  confidence: number | null;
  reason: string;
};

export function normalizeApestText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr")
    .replace(/[’'`-]/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function normalizeApestEmail(value: string) {
  return value.trim().toLocaleLowerCase("fr");
}

function nameVariants(value: string) {
  const normalized = normalizeApestText(value);
  const parts = normalized.split(" ").filter(Boolean);
  const reversed = [...parts].reverse().join(" ");
  const unordered = [...parts].sort((left, right) => left.localeCompare(right, "fr")).join(" ");
  return new Set([normalized, reversed, unordered]);
}

function levenshtein(left: string, right: string) {
  if (left === right) return 0;
  if (!left.length) return right.length;
  if (!right.length) return left.length;
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let leftIndex = 0; leftIndex < left.length; leftIndex += 1) {
    const current = [leftIndex + 1];
    for (let rightIndex = 0; rightIndex < right.length; rightIndex += 1) {
      current.push(Math.min(
        current[rightIndex] + 1,
        previous[rightIndex + 1] + 1,
        previous[rightIndex] + (left[leftIndex] === right[rightIndex] ? 0 : 1),
      ));
    }
    previous = current;
  }
  return previous[right.length];
}

export function apestNameSimilarity(left: string, right: string) {
  let best = 0;
  for (const leftVariant of nameVariants(left)) {
    for (const rightVariant of nameVariants(right)) {
      const length = Math.max(leftVariant.length, rightVariant.length, 1);
      best = Math.max(best, 1 - levenshtein(leftVariant, rightVariant) / length);
    }
  }
  return best;
}

export function matchApestParticipant(
  participant: { name: string; email: string },
  students: ApestStudentAccount[],
): ApestMatch {
  const email = normalizeApestEmail(participant.email);
  const exactEmail = students.filter((student) => normalizeApestEmail(student.email) === email);
  if (exactEmail.length === 1) {
    const confidence = apestNameSimilarity(participant.name, exactEmail[0].fullName);
    if (confidence >= 0.72) {
      return { status: "automatic", userId: exactEmail[0].id, suggestions: [exactEmail[0].id], confidence, reason: "Adresse e-mail identique et identité cohérente" };
    }
    return { status: "review", userId: null, suggestions: [exactEmail[0].id], confidence, reason: "Adresse e-mail identique, identité à vérifier" };
  }
  if (exactEmail.length > 1) {
    return { status: "review", userId: null, suggestions: exactEmail.map((student) => student.id), confidence: 1, reason: "Plusieurs comptes utilisent cette adresse e-mail" };
  }

  const exactNames = students.filter((student) => apestNameSimilarity(participant.name, student.fullName) === 1);
  if (exactNames.length === 1) {
    return { status: "review", userId: null, suggestions: [exactNames[0].id], confidence: 1, reason: "Nom et prénom identiques, adresse e-mail différente" };
  }
  if (exactNames.length > 1) {
    return { status: "review", userId: null, suggestions: exactNames.map((student) => student.id), confidence: 1, reason: "Homonymie détectée" };
  }

  const ranked = students
    .map((student) => ({ student, confidence: apestNameSimilarity(participant.name, student.fullName) }))
    .filter((candidate) => candidate.confidence >= 0.86)
    .sort((left, right) => right.confidence - left.confidence);
  if (ranked.length && (ranked.length === 1 || ranked[0].confidence - ranked[1].confidence >= 0.06)) {
    return { status: "review", userId: null, suggestions: [ranked[0].student.id], confidence: ranked[0].confidence, reason: "Variation orthographique mineure possible" };
  }
  if (ranked.length) {
    return { status: "review", userId: null, suggestions: ranked.slice(0, 5).map((candidate) => candidate.student.id), confidence: ranked[0].confidence, reason: "Plusieurs correspondances possibles" };
  }
  return { status: "unmatched", userId: null, suggestions: [], confidence: null, reason: "Aucun compte correspondant trouvé" };
}
