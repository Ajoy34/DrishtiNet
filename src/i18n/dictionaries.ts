import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "./config";
import type bn from "../../messages/bn.json";

export type Dictionary = typeof bn;

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  bn: () => import("../../messages/bn.json").then((m) => m.default),
  en: () => import("../../messages/en.json").then((m) => m.default),
};

/** The current locale, read from the [lang] root segment. Server only. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!isLocale(value)) notFound();
  return value;
}

/** UI strings for the current locale. Server only. */
export async function getDictionary(): Promise<Dictionary> {
  return dictionaries[await getLocale()]();
}

/** UI strings for a locale you already have (e.g. in generateMetadata). */
export async function getDictionaryFor(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
