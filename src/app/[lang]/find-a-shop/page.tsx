import { Suspense } from "react";
import { PageBody, PageHeader } from "@/components/site/page-header";
import { ShopFinder } from "@/components/shops/shop-finder";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getApprovedShopsAtBuild } from "@/lib/data/build-time";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/find-a-shop", (t) => [t.finder.title, t.finder.intro]);

export default async function FindAShopPage() {
  const [locale, t, built] = await Promise.all([getLocale(), getDictionary(), getApprovedShopsAtBuild()]);
  return (
    <>
      <PageHeader title={t.finder.title} intro={t.finder.intro} />
      <PageBody>
        {/* Reads ?district=…&service=… in the browser. */}
        <Suspense fallback={<p className="text-muted-foreground">{t.common.loading}</p>}>
          <ShopFinder locale={locale} t={{ common: t.common, finder: t.finder }} builtSlugs={built.map((s) => s.slug)} />
        </Suspense>
      </PageBody>
    </>
  );
}
