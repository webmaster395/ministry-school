import { createHash } from "node:crypto";
import { strFromU8, unzipSync } from "fflate";
import { APEST_CODES, type ApestCode, type ApestScoreUnit, type ApestScores } from "./config.ts";
import { normalizeApestEmail, normalizeApestText } from "./matching.ts";

export const APEST_COLUMN_KEYS = ["name", "firstName", "lastName", "email", "A", "P", "E", "S", "T", "testDate"] as const;
export type ApestColumnKey = (typeof APEST_COLUMN_KEYS)[number];
export type ApestColumnMapping = Partial<Record<ApestColumnKey, string>>;

export type ParsedApestRow = {
  sourceRow: number;
  rawName: string;
  firstName: string;
  lastName: string;
  email: string;
  scores: ApestScores;
  scoreUnit: ApestScoreUnit;
  testDate: string | null;
  fingerprint: string;
  rawData: Record<string, unknown>;
};

type WorkbookTable = { headers: string[]; rows: unknown[][] };

const aliases: Record<ApestColumnKey, string[]> = {
  name: ["name", "nom complet", "nom et prenom", "participant", "participant name", "full name"],
  firstName: ["prenom", "first name", "firstname", "given name"],
  lastName: ["nom", "last name", "lastname", "surname", "family name"],
  email: ["email", "e mail", "adresse email", "adresse e mail", "courriel", "mail"],
  A: ["a", "score a", "apostolique", "sensibilite apostolique"],
  P: ["p", "score p", "prophetique", "sensibilite prophetique"],
  E: ["e", "score e", "evangeliste", "evangelique", "sensibilite evangeliste", "sensibilite evangelique"],
  S: ["s", "score s", "pastorale", "pastoral", "sensibilite pastorale"],
  T: ["t", "score t", "doctorale", "doctoral", "sensibilite doctorale"],
  testDate: ["date", "date du test", "test date", "completed at", "completion date"],
};

function normalizedHeader(value: unknown) {
  return normalizeApestText(String(value ?? "")).replace(/\bscore\b/g, "score").trim();
}

export function suggestApestColumnMapping(headers: string[]): ApestColumnMapping {
  const mapping: ApestColumnMapping = {};
  const normalized = headers.map((header) => normalizedHeader(header));
  for (const key of APEST_COLUMN_KEYS) {
    const candidates = aliases[key].map(normalizedHeader);
    const index = normalized.findIndex((header) => candidates.includes(header));
    if (index >= 0) mapping[key] = headers[index];
  }
  return mapping;
}

export function validateApestColumnMapping(mapping: ApestColumnMapping) {
  const missing = ["email", ...APEST_CODES].filter((key) => !mapping[key as ApestColumnKey]);
  if (!mapping.name && !(mapping.firstName && mapping.lastName)) missing.unshift("name");
  return missing;
}

function parseCsv(text: string) {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = [",", ";", "\t"].sort((left, right) => firstLine.split(right).length - firstLine.split(left).length)[0];
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') { value += '"'; index += 1; }
      else quoted = !quoted;
    } else if (character === delimiter && !quoted) {
      row.push(value); value = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(value); rows.push(row); row = []; value = "";
    } else value += character;
  }
  if (value || row.length) { row.push(value); rows.push(row); }
  return rows;
}

function decodeXml(value: string) {
  return value
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&amp;/g, "&")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(Number.parseInt(code, 16)));
}

function columnIndex(reference: string) {
  const letters = reference.match(/^[A-Z]+/i)?.[0].toUpperCase() ?? "A";
  return [...letters].reduce((value, letter) => value * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}

function assertSafeXlsxArchive(buffer: Buffer) {
  const maximumEntrySize = 25 * 1024 * 1024;
  const maximumExpandedSize = 50 * 1024 * 1024;
  let expandedSize = 0;
  let entries = 0;
  for (let offset = 0; offset + 46 <= buffer.length;) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) { offset += 1; continue; }
    const entrySize = buffer.readUInt32LE(offset + 24);
    const fileNameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    expandedSize += entrySize;
    entries += 1;
    if (entrySize > maximumEntrySize || expandedSize > maximumExpandedSize || entries > 500) throw new Error("FICHIER_EXCEL_TROP_VOLUMINEUX");
    offset += 46 + fileNameLength + extraLength + commentLength;
  }
  if (!entries) throw new Error("FICHIER_EXCEL_INVALIDE");
}

function parseXlsx(buffer: Buffer) {
  assertSafeXlsxArchive(buffer);
  let files: Record<string, Uint8Array>;
  try { files = unzipSync(buffer); } catch { throw new Error("FICHIER_EXCEL_INVALIDE"); }
  const readXml = (path: string) => files[path] ? strFromU8(files[path]) : "";
  const sharedXml = readXml("xl/sharedStrings.xml");
  const sharedStrings = [...sharedXml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map((match) =>
    [...match[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((part) => decodeXml(part[1])).join(""),
  );
  const workbookXml = readXml("xl/workbook.xml");
  const firstRelationshipId = workbookXml.match(/<sheet\b[^>]*(?:r:id|id)="([^"]+)"[^>]*\/?\s*>/)?.[1];
  const relationshipsXml = readXml("xl/_rels/workbook.xml.rels");
  const escapedId = firstRelationshipId?.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const target = escapedId
    ? relationshipsXml.match(new RegExp(`<Relationship\\b[^>]*Id="${escapedId}"[^>]*Target="([^"]+)"`, "i"))?.[1]
    : null;
  const sheetPath = target ? `xl/${target.replace(/^\//, "").replace(/^xl\//, "")}` : "xl/worksheets/sheet1.xml";
  const sheetXml = readXml(sheetPath);
  if (!sheetXml) throw new Error("FICHIER_EXCEL_INVALIDE");
  const rows: unknown[][] = [];
  for (const rowMatch of sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const row: unknown[] = [];
    for (const cellMatch of rowMatch[1].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/g)) {
      const attributes = cellMatch[1];
      const content = cellMatch[2];
      const reference = attributes.match(/\br="([^"]+)"/)?.[1] ?? "A1";
      const type = attributes.match(/\bt="([^"]+)"/)?.[1] ?? "n";
      const rawValue = content.match(/<v\b[^>]*>([\s\S]*?)<\/v>/)?.[1]
        ?? content.match(/<t\b[^>]*>([\s\S]*?)<\/t>/)?.[1]
        ?? "";
      const decoded = decodeXml(rawValue);
      const value = type === "s" ? sharedStrings[Number(decoded)] ?? "" : type === "n" && decoded !== "" ? Number(decoded) : decoded;
      row[columnIndex(reference)] = value;
    }
    rows.push(row);
  }
  return rows;
}

export function readApestWorkbook(buffer: Buffer, fileName: string): WorkbookTable {
  const extension = fileName.toLocaleLowerCase("fr").split(".").at(-1);
  if (!extension || !["csv", "xlsx"].includes(extension)) throw new Error("FORMAT_NON_PRIS_EN_CHARGE");
  const matrix = extension === "csv"
    ? parseCsv(buffer.toString("utf8").replace(/^\uFEFF/, ""))
    : parseXlsx(buffer);
  if (!matrix.length) throw new Error("FICHIER_VIDE");
  const headers = matrix[0].map((value) => String(value ?? "").trim());
  if (!headers.some(Boolean)) throw new Error("ENTETES_MANQUANTES");
  return { headers, rows: matrix.slice(1) };
}

function valueAt(row: unknown[], headers: string[], header: string | undefined) {
  if (!header) return "";
  const index = headers.indexOf(header);
  return index < 0 ? "" : row[index];
}

function parseScore(value: unknown, code: ApestCode) {
  const normalized = typeof value === "string" ? value.trim().replace(",", ".").replace(/\s*%$/, "") : value;
  if (normalized === "" || normalized == null) throw new Error(`SCORE_${code}_INVALIDE`);
  const score = Number(normalized);
  if (!Number.isFinite(score) || score < 0) throw new Error(`SCORE_${code}_INVALIDE`);
  return score;
}

function parseDate(value: unknown) {
  if (value == null || value === "") return null;
  const date = value instanceof Date
    ? value
    : typeof value === "number"
      ? new Date(Date.UTC(1899, 11, 30) + value * 86_400_000)
      : new Date(String(value));
  if (Number.isNaN(date.getTime())) throw new Error("DATE_INVALIDE");
  return date.toISOString();
}

function splitName(value: string) {
  const name = value.trim().replace(/\s+/g, " ");
  if (!name) return { firstName: "", lastName: "" };
  if (name.includes(",")) {
    const [lastName, ...firstParts] = name.split(",");
    return { firstName: firstParts.join(" ").trim(), lastName: lastName.trim() };
  }
  const parts = name.split(" ");
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

function explicitPercentage(headers: string[], mapping: ApestColumnMapping) {
  return APEST_CODES.some((code) => {
    const header = mapping[code];
    return header ? /%|pourcentage|percent/i.test(headers[headers.indexOf(header)] ?? "") : false;
  });
}

export function parseApestRows(table: WorkbookTable, mapping: ApestColumnMapping) {
  const missing = validateApestColumnMapping(mapping);
  if (missing.length) throw new Error(`COLONNES_MANQUANTES:${missing.join(",")}`);
  const scoreUnit: ApestScoreUnit = explicitPercentage(table.headers, mapping) ? "percentage" : "raw";
  const parsed: ParsedApestRow[] = [];
  const errors: Array<{ row: number; message: string }> = [];

  table.rows.forEach((row, index) => {
    const sourceRow = index + 2;
    if (!row.some((value) => String(value ?? "").trim())) return;
    try {
      const explicitFirstName = String(valueAt(row, table.headers, mapping.firstName) ?? "").trim();
      const explicitLastName = String(valueAt(row, table.headers, mapping.lastName) ?? "").trim();
      const rawName = mapping.name
        ? String(valueAt(row, table.headers, mapping.name) ?? "").trim()
        : `${explicitFirstName} ${explicitLastName}`.trim();
      const split = splitName(rawName);
      const firstName = explicitFirstName || split.firstName;
      const lastName = explicitLastName || split.lastName;
      const email = normalizeApestEmail(String(valueAt(row, table.headers, mapping.email) ?? ""));
      if (!rawName || !email || !email.includes("@")) throw new Error("IDENTITE_INCOMPLETE");
      const scores = Object.fromEntries(APEST_CODES.map((code) => [code, parseScore(valueAt(row, table.headers, mapping[code]), code)])) as ApestScores;
      const testDate = parseDate(valueAt(row, table.headers, mapping.testDate));
      const rawData = Object.fromEntries(table.headers.map((header, columnIndex) => [header, row[columnIndex] ?? null]));
      const fingerprint = createHash("sha256").update([
        normalizeApestText(rawName), email, testDate ?? "", ...APEST_CODES.map((code) => String(scores[code])),
      ].join("|")).digest("hex");
      parsed.push({ sourceRow, rawName, firstName, lastName, email, scores, scoreUnit, testDate, fingerprint, rawData });
    } catch (error) {
      errors.push({ row: sourceRow, message: error instanceof Error ? error.message : "LIGNE_INVALIDE" });
    }
  });
  return { rows: parsed, errors, scoreUnit };
}

export function apestFileHash(buffer: Buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}
