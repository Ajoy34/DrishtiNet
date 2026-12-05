import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopProfile } from "@/components/shops/shop-profile";
import { isLocale } from "@/i18n/config";
import { getDictionaryFor } from "@/i18n/dictionaries";
import { getApprovedShopsAtBuild } from "@/lib/data/build-time";
import { areaLabel } from "@/lib/locations";
import { pageMetadata } from "@/lib/metadata";

/**
 * Static page for every shop approved at build time (search engines see the full profile).
 * Shops approved later open at /shop/?s=<slug> until the next deploy; the nightly build adds them.
 * "_" is a placeholder so the route still builds when there are no shops yet.
 */
export async function generateStaticParams() {
  const shops = await getApprovedShopsAtBuild();
  return shops.length ? shops.map((s) => ({ slug: s.slug })) : [{ slug: "_" }];
}

async function load(params: PageProps<"/[lang]/shops/[slug]">["params"]) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const shop = (await getApprovedShopsAtBuild()).find((s) => s.slug === slug);
  return { lang, shop, t: await getDictionaryFor(lang) };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/shops/[slug]">): Promise<Metadata> {
  const { lang, shop } = await load(params);
  if (!shop) return { robots: { index: false } };
  const area = areaLabel(shop.district, shop.upazila, lang);
  return {
    ...pageMetadata(lang, `/shops/${shop.slug}`, `${shop.name[lang]}${area ? `, ${area}` : ""}`, shop.description || undefined),
    robots: shop.isDemo ? { index: false } : undefined,
  };
}

export default async function ShopPage({ params }: PageProps<"/[lang]/shops/[slug]">) {
  const { lang, shop, t } = await load(params);
  if (!shop) notFound();
  return <ShopProfile shop={shop} locale={lang} t={{ shop: t.shop, common: t.common, days: t.days, forms: t.forms }} />;
}
