/**
 * Explains a glasses prescription in plain words. Pure logic, no UI: returns message keys
 * (messages/*.json → rx.*) with values to fill in. It explains the numbers only; it never
 * judges whether a prescription is right for someone.
 */
import { toAsciiDigits } from "@/lib/phone";

export type RxLine = { sph: string; cyl: string; axis: string; add: string };
export type RxLevel = "mild" | "moderate" | "high";
export type RxNote = { key: string; values?: Record<string, string>; level?: RxLevel };

/** "−2,25" / "-২.২৫" / "+1" → number; "" → 0; garbage → NaN. */
export function parsePower(raw: string): number {
  const s = toAsciiDigits(raw).trim().replace(/[−–—]/g, "-").replace(",", ".").replace(/\s+/g, "");
  if (s === "" || /^(pl|plano|0)$/i.test(s)) return 0;
  return /^[+-]?\d+(\.\d+)?$/.test(s) ? Number(s) : Number.NaN;
}

export const formatPower = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(2)}`;
const onQuarterStep = (n: number) => Math.abs(n * 4 - Math.round(n * 4)) < 1e-6;

/** Commonly used bands (myopia, hyperopia, astigmatism). A general guide, not a diagnosis. */
export function sphereLevel(sph: number): RxLevel {
  const a = Math.abs(sph);
  if (sph < 0) return a <= 3 ? "mild" : a <= 6 ? "moderate" : "high";
  return a <= 2 ? "mild" : a <= 5 ? "moderate" : "high";
}
export function cylinderLevel(cyl: number): RxLevel {
  const a = Math.abs(cyl);
  return a < 1 ? "mild" : a <= 2 ? "moderate" : "high";
}

export function explainLine(line: RxLine): RxNote[] {
  const notes: RxNote[] = [];
  const fields = { sph: line.sph, cyl: line.cyl, add: line.add };
  for (const [, raw] of Object.entries(fields)) {
    if (raw.trim() && Number.isNaN(parsePower(raw))) notes.push({ key: "invalid", values: { value: raw.trim() } });
  }
  if (notes.length) return notes;

  const sph = parsePower(line.sph);
  const cyl = parsePower(line.cyl);
  const add = parsePower(line.add);
  for (const n of [sph, cyl, add]) {
    if (n !== 0 && !onQuarterStep(n)) notes.push({ key: "step", values: { value: formatPower(n) } });
  }

  if (sph === 0) notes.push({ key: "sphNone" });
  else notes.push({ key: sph < 0 ? "sphMinus" : "sphPlus", values: { power: formatPower(sph) }, level: sphereLevel(sph) });

  if (cyl === 0) notes.push({ key: "cylNone" });
  else {
    const axisRaw = toAsciiDigits(line.axis).replace(/[^\d]/g, "");
    const axis = Number(axisRaw);
    if (!axisRaw) notes.push({ key: "axisMissing" });
    else if (axis < 1 || axis > 180) notes.push({ key: "axisInvalid" });
    else notes.push({ key: "cyl", values: { power: formatPower(cyl), axis: String(axis) }, level: cylinderLevel(cyl) });
  }

  if (add !== 0) {
    notes.push({ key: add > 0 ? "add" : "addMinus", values: { add: formatPower(add), reading: formatPower(sph + add) } });
  }

  // Strongest meridian (sphere, or sphere + cylinder) decides whether thinner lenses help.
  const strongest = Math.max(Math.abs(sph), Math.abs(sph + cyl));
  if (strongest >= 4) notes.push({ key: "suggestHighIndex", values: { power: Math.max(Math.abs(sph), Math.abs(sph + cyl)).toFixed(2) } });
  return notes;
}

export function explainPd(raw: string): RxNote | null {
  const s = toAsciiDigits(raw).trim();
  if (!s) return null;
  const parts = s.split(/[\/\s]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0);
  if (!parts.length) return { key: "invalid", values: { value: raw.trim() } };
  const total = parts.length === 2 ? parts[0] + parts[1] : parts[0];
  return total >= 50 && total <= 75 ? { key: "pdNote", values: { pd: String(total) } } : { key: "pdOdd" };
}
