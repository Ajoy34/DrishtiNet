/**
 * Bangladeshi mobile numbers: 01[3-9]XXXXXXXX (11 digits), stored as E.164 (+8801XXXXXXXXX).
 * Accepts Bangla digits, spaces, dashes, and +880 / 880 / 0 prefixes.
 */

const BANGLA_DIGITS = "০১২৩৪৫৬৭৮৯";

export function toAsciiDigits(value: string): string {
  return value.replace(/[০-৯]/g, (d) => String(BANGLA_DIGITS.indexOf(d)));
}

/** Returns +8801XXXXXXXXX, or null if the input is not a valid BD mobile number. */
export function normaliseBdMobile(input: string): string | null {
  let digits = toAsciiDigits(input).replace(/[\s\-().]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("880")) digits = digits.slice(3);
  if (digits.startsWith("1") && digits.length === 10) digits = `0${digits}`;
  if (!/^01[3-9]\d{8}$/.test(digits)) return null;
  return `+88${digits}`;
}

/** +8801712345678 → 01712-345678 (for display). */
export function formatBdMobile(e164: string): string {
  const local = e164.replace(/^\+88/, "");
  return local.length === 11 ? `${local.slice(0, 5)}-${local.slice(5)}` : e164;
}
