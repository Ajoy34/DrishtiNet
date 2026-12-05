import type { DayKey, Hours } from "@/lib/data/types";

export const dayKeys: DayKey[] = ["sat", "sun", "mon", "tue", "wed", "thu", "fri"];
const jsDayToKey: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/** Weekday and minutes since midnight in Bangladesh time, whatever the device's time zone. */
export function dhakaNow(now = new Date()): { day: DayKey; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day: jsDayToKey[weekday < 0 ? 0 : weekday], minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
};

/** True / false when the hours say so; null when the shop has not entered hours. */
export function isOpenNow(hours: Hours, now = new Date()): boolean | null {
  if (!hours || Object.keys(hours).length === 0) return null;
  const { day, minutes } = dhakaNow(now);

  // Still inside yesterday's hours if they run past midnight (e.g. Fri 18:00–01:00 at Sat 00:30).
  const yesterday = hours[dayKeys[(dayKeys.indexOf(day) + 6) % 7]];
  if (yesterday) {
    const open = toMinutes(yesterday.open);
    const close = toMinutes(yesterday.close);
    if (open !== null && close !== null && close < open && minutes < close) return true;
  }

  const today = hours[day];
  if (!today) return false;
  const open = toMinutes(today.open);
  const close = toMinutes(today.close);
  if (open === null || close === null) return null;
  return close > open ? minutes >= open && minutes < close : minutes >= open;
}
