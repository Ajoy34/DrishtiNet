import { Suspense } from "react";
import { ClientShopPage } from "@/components/shops/client-shop-page";
import { getDictionary, getLocale } from "@/i18n/dictionaries";

export const metadata = { robots: { index: false } };

/** Browser-rendered shop page for shops approved after the last build (/shop/?s=<slug>). */
export default async function ShopFallbackPage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <Suspense fallback={<p className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground">{t.shop.loading}</p>}>
      <ClientShopPage locale={locale} t={{ shop: t.shop, common: t.common, days: t.days, forms: t.forms }} />
    </Suspense>
  );
}
