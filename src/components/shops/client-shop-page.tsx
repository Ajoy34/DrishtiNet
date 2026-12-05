"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/site/notice";
import type { Locale } from "@/i18n/config";
import { useAsync } from "@/lib/use-async";
import { ShopProfile, type ShopProfileStrings } from "./shop-profile";

/** /shop/?s=<slug>: shops approved after the last build, loaded in the browser. */
export function ClientShopPage({ locale, t }: { locale: Locale; t: ShopProfileStrings }) {
  const slug = useSearchParams().get("s") ?? "";
  const { data: shop, error, loading, retry } = useAsync(async () => {
    if (!slug) return null;
    const { fetchShopBySlug } = await import("@/lib/data/client");
    return fetchShopBySlug(slug);
  }, [slug]);

  // Static export: this page has no per-shop metadata, so set the tab title in the browser.
  useEffect(() => {
    if (shop) document.title = `${shop.name[locale]} | ${locale === "bn" ? "দৃষ্টিনেট" : "DrishtiNet"}`;
  }, [shop, locale]);

  if (loading) return <p role="status" className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground">{t.shop.loading}</p>;
  if (error)
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Notice variant="warning">
          <p>{t.common.error}</p>
          <Button size="sm" variant="outline" onClick={retry}>
            {t.common.retry}
          </Button>
        </Notice>
      </div>
    );
  if (!shop) return <p className="mx-auto max-w-6xl px-4 py-16">{t.shop.notFound}</p>;
  return <ShopProfile shop={shop} locale={locale} t={t} />;
}
