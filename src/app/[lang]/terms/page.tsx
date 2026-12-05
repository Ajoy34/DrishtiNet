import { LegalPage } from "@/components/site/legal-page";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/terms", (t) => [t.legal.terms.title, t.legal.terms.intro]);

export default async function Page() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  return <LegalPage locale={locale} doc={t.legal.terms} labels={t.legal} />;
}
