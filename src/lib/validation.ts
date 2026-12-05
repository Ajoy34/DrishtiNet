/**
 * Quick client-side checks for the public forms. They mirror firestore.rules, which is the
 * real gate (the browser can be bypassed). Returns message keys from `forms` in messages/*.json.
 */
import { z } from "zod";
import { normaliseBdMobile } from "@/lib/phone";

export type FormErrorKey = "nameInvalid" | "phoneInvalid" | "emailInvalid" | "messageShort" | "required" | "chooseOne";

export const checkName = (v: string): FormErrorKey | null => {
  const t = v.trim();
  return t.length >= 2 && t.length <= 80 ? null : "nameInvalid";
};

export const checkPhone = (v: string): { e164: string | null; error: FormErrorKey | null } => {
  const e164 = normaliseBdMobile(v);
  return { e164, error: e164 ? null : "phoneInvalid" };
};

export const checkEmail = (v: string): FormErrorKey | null =>
  z.email().max(120).safeParse(v.trim()).success ? null : "emailInvalid";

export const checkMessage = (v: string, min = 10): FormErrorKey | null =>
  v.trim().length >= min ? null : "messageShort";

export const checkRequired = (v: string, min = 2): FormErrorKey | null => (v.trim().length >= min ? null : "required");
