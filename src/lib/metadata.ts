import type { Metadata } from "next";
import { href, isLocale, type Locale } from "@/i18n/config";
import { getDictionaryFor, type Dictionary } from "@/i18n/dictionaries";

/** Per-page metadata with canonical + hreflang links (paths end in "/" to match trailingSlash). */
export function pageMetadata(locale: Locale, path: string, title: string, description?: string): Metadata {
  const url = (l: Locale) => `${href(l, path)}/`.replace(/\/+$/, "/");
  return {
    title,
    description,
    alternates: { canonical: url(locale), languages: { bn: url("bn"), en: url("en") } },
    openGraph: { title, description, url: url(locale) },
  };
}

/** generateMetadata for a simple page: `export const generateMetadata = metadataFor("/about", (t) => [t.about.title, t.about.intro]);` */
export function metadataFor(path: string, pick: (t: Dictionary) => [string, string?]) {
  return async ({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> => {
    const { lang } = await params;
    if (!isLocale(lang)) return {};
    const [title, description] = pick(await getDictionaryFor(lang));
    return pageMetadata(lang, path, title, description);
  };
}
