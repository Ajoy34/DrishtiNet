/** Locale settings shared by server-rendered (build-time) and client code. */

export const locales = ["bn", "en"] as const;
export type Locale = (typeof locales)[number];

/** Bangla first: used when the visitor has not picked a language. */
export const defaultLocale: Locale = "bn";

/** Cookie that remembers the language a visitor picked. */
export const LOCALE_COOKIE = "NEXT_LOCALE";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Build a link inside the site for a given locale, e.g. href("bn", "/find-a-shop"). */
export function href(locale: Locale, path: string = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** Swap the locale prefix of a pathname, keeping the rest of the path. */
export function switchLocalePath(pathname: string, to: Locale): string {
  const parts = pathname.split("/");
  if (parts.length > 1 && isLocale(parts[1])) {
    parts[1] = to;
    return parts.join("/") || `/${to}`;
  }
  return href(to, pathname);
}
