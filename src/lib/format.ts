import type { Locale } from "@/i18n/config";

const intlLocale = (locale: Locale) => (locale === "bn" ? "bn-BD" : "en-GB");

/** "শনিবার, ১৪ ডিসেম্বর ২০২৬" / "Saturday, 14 December 2026" in Bangladesh time. */
export function formatDate(ms: number, locale: Locale, withWeekday = true): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: "Asia/Dhaka",
    weekday: withWeekday ? "long" : undefined,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(ms);
}

/** "14:30" → "২:৩০ PM" style local time text. */
export function formatTime(hhmm: string, locale: Locale): string {
  const [h, m] = hhmm.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const d = new Date(Date.UTC(2000, 0, 1, h, m));
  return new Intl.DateTimeFormat(intlLocale(locale), { timeZone: "UTC", hour: "numeric", minute: "2-digit" }).format(d);
}

export function formatNumber(n: number, locale: Locale): string {
  return new Intl.NumberFormat(intlLocale(locale)).format(n);
}

/** "৳ ৫০০–১,২০০" */
export function formatTaka(min: number, max: number | null, locale: Locale): string {
  const a = formatNumber(min, locale);
  return max && max !== min ? `৳ ${a}–${formatNumber(max, locale)}` : `৳ ${a}`;
}
