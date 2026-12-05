import Link from "next/link";
import { ArrowRight, FlaskConical, HandHeart, MapPin, Microscope, Search, Store } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { ArticleCard } from "@/components/articles/article-card";
import { HomeStats, NextCamp } from "@/components/home/home-live";
import { services } from "@/config/catalog";
import { articles } from "@/content/eye-health";
import { href } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { divisions, placeName } from "@/lib/locations";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default async function HomePage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  const h = t.home;

  return (
    <>
      <section className="bg-gradient-to-b from-secondary to-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:py-20 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight text-balance text-primary md:text-5xl md:leading-tight">{h.heroTitle}</h1>
            <p className="text-lg text-muted-foreground md:text-xl">{h.heroSubtitle}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href={href(locale, "/find-a-shop")} className={buttonVariants({ size: "lg" })}>
                <MapPin aria-hidden="true" />
                {h.ctaFindShop}
              </Link>
              <Link href={href(locale, "/partner")} className={buttonVariants({ variant: "cta", size: "lg" })}>
                <Store aria-hidden="true" />
                {h.ctaListShop}
              </Link>
            </div>
          </div>

          {/* Plain GET form: works before (or without) JavaScript. */}
          <form
            action={`${basePath}${href(locale, "/find-a-shop")}/`}
            method="get"
            className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm"
            aria-labelledby="quick-search"
          >
            <h2 id="quick-search" className="text-xl font-semibold">
              {h.searchTitle}
            </h2>
            <div className="space-y-2">
              <Label htmlFor="qs-district">{h.searchDistrict}</Label>
              <NativeSelect id="qs-district" name="district" defaultValue="">
                <option value="">{h.anyDistrict}</option>
                {divisions.map((d) => (
                  <optgroup key={d.key} label={placeName(d, locale)}>
                    {d.districts.map((x) => (
                      <option key={x.key} value={x.key}>
                        {placeName(x, locale)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <Label htmlFor="qs-service">{h.searchService}</Label>
              <NativeSelect id="qs-service" name="service" defaultValue="">
                <option value="">{h.anyService}</option>
                {services.map((s) => (
                  <option key={s.key} value={s.key}>
                    {locale === "bn" ? s.nameBn : s.nameEn}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <button type="submit" className={buttonVariants({ className: "w-full" })}>
              <Search aria-hidden="true" />
              {h.searchButton}
            </button>
          </form>
        </div>
      </section>

      <HomeStats locale={locale} t={h} />

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-14">
        <NextCamp locale={locale} t={{ home: h, camps: t.camps, common: t.common }} />

        <section aria-labelledby="articles">
          <div className="mb-4 flex items-end justify-between gap-4">
            <h2 id="articles" className="text-2xl font-bold text-primary">
              {h.latestArticles}
            </h2>
            <Link href={href(locale, "/eye-health")} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              {t.common.seeAll}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {articles.slice(0, 3).map((a) => (
              <li key={a.slug}>
                <ArticleCard article={a} locale={locale} t={{ eyeHealth: t.eyeHealth, common: t.common }} />
              </li>
            ))}
          </ul>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm">
            <Microscope aria-hidden="true" className="size-8 text-primary" />
            <h2 className="text-xl font-bold text-primary">{h.researchTitle}</h2>
            <p className="text-muted-foreground">{h.researchBody}</p>
            <Link href={href(locale, "/research")} className={buttonVariants({ variant: "outline", className: "mt-auto self-start" })}>
              {h.researchCta}
            </Link>
          </section>
          <section className="flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm">
            <FlaskConical aria-hidden="true" className="size-8 text-primary" />
            <h2 className="text-xl font-bold text-primary">{h.deviceTitle}</h2>
            <p className="text-muted-foreground">{h.deviceBody}</p>
            <Link href={href(locale, "/device")} className={buttonVariants({ variant: "outline", className: "mt-auto self-start" })}>
              {h.deviceCta}
            </Link>
          </section>
        </div>
      </div>

      <section className="bg-secondary">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-12 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <h2 className="flex items-center gap-2 text-2xl font-bold text-primary">
              <HandHeart aria-hidden="true" className="size-7" />
              {h.supportTitle}
            </h2>
            <p className="max-w-2xl text-muted-foreground">{h.supportBody}</p>
          </div>
          <Link href={href(locale, "/support-us")} className={buttonVariants({ variant: "cta", size: "lg" })}>
            {h.supportCta}
          </Link>
        </div>
      </section>
    </>
  );
}
