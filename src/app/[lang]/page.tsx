import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Glasses,
  HandHeart,
  MapPin,
  MessagesSquare,
  Microscope,
  Navigation,
  ScanEye,
  Search,
  ShoppingBag,
  Stethoscope,
  Store,
  Tent,
  Truck,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { ArticleCard } from "@/components/articles/article-card";
import { HomeStats, NextCamp } from "@/components/home/home-live";
import { CountUp, Reveal } from "@/components/site/motion";
import { Photo } from "@/components/site/photo";
import { services } from "@/config/catalog";
import { articles } from "@/content/eye-health";
import { factSources, facts } from "@/content/facts";
import { href } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { divisions, placeName } from "@/lib/locations";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default async function HomePage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  const h = t.home;
  const credit = h.photoCredit;

  const serviceCards = [
    { key: "near", Icon: Navigation, path: "/find-a-shop", after: "?mode=near", tone: "bg-sky-100 text-sky-800" },
    { key: "doctors", Icon: Stethoscope, path: "/doctor-visits", after: "", tone: "bg-emerald-100 text-emerald-800" },
    { key: "mart", Icon: ShoppingBag, path: "/mart", after: "", tone: "bg-amber-100 text-amber-800" },
    { key: "camps", Icon: Tent, path: "/eye-camps", after: "", tone: "bg-rose-100 text-rose-800" },
    { key: "tests", Icon: ScanEye, path: "/eye-tests", after: "", tone: "bg-violet-100 text-violet-800" },
    { key: "glasses", Icon: Glasses, path: "/glasses-guide", after: "#rx", tone: "bg-teal-100 text-teal-800" },
  ] as const;

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-secondary via-background to-background">
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-primary/15 blur-3xl dn-blob" />
        <div aria-hidden="true" className="pointer-events-none absolute top-40 -right-20 size-80 rounded-full bg-cta/25 blur-3xl dn-blob" style={{ animationDelay: "-6s" }} />

        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pt-10 pb-14 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <div className="space-y-6">
            <p className="dn-fade-up inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/80 px-3 py-1 text-sm font-medium text-primary shadow-sm">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full rounded-full bg-cta dn-ping" />
                <span className="relative inline-flex size-2 rounded-full bg-cta" />
              </span>
              {h.eyebrow}
            </p>
            <h1 className="dn-fade-up text-4xl leading-tight font-bold tracking-tight text-balance text-primary md:text-5xl lg:text-6xl" style={{ animationDelay: "80ms" }}>
              {h.heroTitle}
            </h1>
            <p className="dn-fade-up max-w-xl text-lg text-muted-foreground md:text-xl" style={{ animationDelay: "160ms" }}>
              {h.heroSubtitle}
            </p>
            <div className="dn-fade-up flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "240ms" }}>
              <Link href={`${href(locale, "/find-a-shop")}/?mode=near`} className={buttonVariants({ size: "lg", className: "shadow-lg shadow-primary/20" })}>
                <MapPin aria-hidden="true" />
                {h.ctaFindShop}
              </Link>
              <Link href={href(locale, "/mart")} className={buttonVariants({ variant: "cta", size: "lg", className: "shadow-lg shadow-cta/30" })}>
                <ShoppingBag aria-hidden="true" />
                {h.martCta}
              </Link>
            </div>
          </div>

          {/* Photo collage with gently floating badges. */}
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <Photo name="childrenCumilla" locale={locale} priority ratio={4 / 3} creditLabel={credit} className="rounded-3xl border-4 border-background shadow-2xl" sizes="(min-width: 1024px) 45vw, 92vw" />
            <Photo name="girlGlasses" locale={locale} ratio={1} credit={false} className="dn-float absolute -bottom-8 -left-4 size-28 rounded-full border-4 border-background shadow-xl md:size-36" sizes="150px" />
            <Photo name="boyGlasses" locale={locale} ratio={1} credit={false} className="dn-float-slow absolute -top-6 -right-3 size-24 rounded-full border-4 border-background shadow-xl md:size-32" sizes="130px" />
            <span className="dn-float absolute top-6 -left-5 hidden items-center gap-2 rounded-full bg-background px-3 py-2 text-sm font-semibold shadow-lg sm:flex" style={{ animationDelay: "-2s" }}>
              <Tent aria-hidden="true" className="size-4 text-rose-600" />
              {h.badgeCamps}
            </span>
            <span className="dn-float-slow absolute right-2 bottom-10 hidden items-center gap-2 rounded-full bg-background px-3 py-2 text-sm font-semibold shadow-lg sm:flex">
              <Stethoscope aria-hidden="true" className="size-4 text-emerald-600" />
              {h.badgeDoctors}
            </span>
            <span className="dn-float absolute -bottom-4 left-1/2 hidden -translate-x-1/2 items-center gap-2 rounded-full bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground shadow-lg md:flex" style={{ animationDelay: "-3.5s" }}>
              <Truck aria-hidden="true" className="size-4" />
              {h.badgeMart}
            </span>
          </div>
        </div>

        {/* Quick search: a plain GET form that works before (or without) JavaScript. */}
        <div className="relative mx-auto max-w-6xl px-4 pb-12">
          <form action={`${basePath}${href(locale, "/find-a-shop")}/`} method="get" aria-labelledby="quick-search" className="grid gap-3 rounded-2xl border bg-card/95 p-4 shadow-lg backdrop-blur sm:grid-cols-[1fr_1fr_auto] sm:items-end md:p-5">
            <h2 id="quick-search" className="sr-only">
              {h.searchTitle}
            </h2>
            <div className="space-y-1.5">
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
            <div className="space-y-1.5">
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
            <button type="submit" className={buttonVariants({ className: "w-full sm:w-auto" })}>
              <Search aria-hidden="true" />
              {h.searchButton}
            </button>
          </form>
        </div>
      </section>

      {/* ── The gap, in verified numbers ─────────────────────────────────── */}
      <section aria-labelledby="gap" className="relative overflow-hidden bg-primary text-primary-foreground">
        <div aria-hidden="true" className="absolute inset-0 opacity-10 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="relative mx-auto max-w-6xl space-y-8 px-4 py-14">
          <Reveal className="max-w-2xl space-y-3">
            <h2 id="gap" className="text-3xl font-bold md:text-4xl">
              {h.gapTitle}
            </h2>
            <p className="text-lg text-primary-foreground/85">{h.gapIntro}</p>
          </Reveal>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((f, i) => (
              <Reveal key={f.label.en} delay={i * 100} className="rounded-2xl bg-white/10 p-5 backdrop-blur">
                <dd className="text-4xl font-bold text-cta">
                  <CountUp value={f.value} locale={locale} decimals={f.value % 1 ? 1 : 0} suffix={f.suffix?.[locale] ?? ""} />
                </dd>
                <dt className="mt-2 text-primary-foreground/90">{f.label[locale]}</dt>
              </Reveal>
            ))}
          </dl>
          <p className="text-xs text-primary-foreground/70">
            {h.sources}:{" "}
            {factSources.map((s, i) => (
              <span key={s.url}>
                {i > 0 ? " · " : ""}
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline" lang="en">
                  {s.name}
                </a>
              </span>
            ))}
          </p>
        </div>
      </section>

      <HomeStats locale={locale} t={h} />

      {/* ── Services ─────────────────────────────────────────────────────── */}
      <section aria-labelledby="services" className="mx-auto max-w-6xl px-4 py-16">
        <Reveal>
          <h2 id="services" className="mb-8 text-center text-3xl font-bold text-primary md:text-4xl">
            {h.servicesTitle}
          </h2>
        </Reveal>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {serviceCards.map(({ key, Icon, path, after, tone }, i) => (
            <Reveal as="li" key={key} delay={i * 70}>
              <Link href={`${href(locale, path)}/${after}`} className="group flex h-full gap-4 rounded-2xl border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${tone} transition group-hover:scale-110`}>
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                <span>
                  <span className="flex items-center gap-1 text-lg font-semibold">
                    {h.services[key].title}
                    <ArrowRight aria-hidden="true" className="size-4 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
                  </span>
                  <span className="mt-1 block text-muted-foreground">{h.services[key].body}</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* ── Eye guides ───────────────────────────────────────────────────── */}
      <section aria-labelledby="guides" className="mx-auto max-w-6xl px-4 pb-16">
        <Reveal>
          <h2 id="guides" className="text-center text-3xl font-bold text-primary md:text-4xl">
            {h.guidesTitle}
          </h2>
          <p className="mt-2 mb-8 text-center text-lg text-muted-foreground">{h.guidesIntro}</p>
        </Reveal>
        <ul className="grid gap-4 md:grid-cols-3">
          {(
            [
              { path: "/eye-check", title: t.nav.symptomHelper, body: h.guideHelper, Icon: MessagesSquare, tone: "from-primary to-teal-600 text-primary-foreground" },
              { path: "/eye-tests", title: t.nav.eyeTests, body: h.guideTests, Icon: Microscope, tone: "from-sky-50 to-sky-100 text-foreground" },
              { path: "/glasses-guide", title: t.nav.glassesGuide, body: h.guideGlasses, Icon: Glasses, tone: "from-amber-50 to-amber-100 text-foreground" },
            ] as const
          ).map(({ path, title, body, Icon, tone }, i) => (
            <Reveal as="li" key={path} delay={i * 80}>
              <Link
                href={`${href(locale, path)}/`}
                className={`group flex h-full flex-col gap-3 rounded-2xl bg-gradient-to-br p-6 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-lg ${tone}`}
              >
                <Icon aria-hidden="true" className="size-9 transition group-hover:scale-110" />
                <span className="text-xl font-bold">{title}</span>
                <span className="flex-1 opacity-85">{body}</span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  {h.guideOpen}
                  <ArrowRight aria-hidden="true" className="size-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* ── Near me ──────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <Reveal className="relative grid items-center gap-8 overflow-hidden rounded-3xl bg-gradient-to-br from-sky-50 to-teal-50 p-6 md:grid-cols-2 md:p-10">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-primary">{h.nearTitle}</h2>
            <p className="text-lg text-muted-foreground">{h.nearBody}</p>
            <Link href={`${href(locale, "/find-a-shop")}/?mode=near`} className={buttonVariants({ size: "lg" })}>
              <Navigation aria-hidden="true" />
              {h.nearCta}
            </Link>
          </div>
          {/* A tiny "radar" of pins (decorative). */}
          <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-xs">
            <div className="absolute inset-0 rounded-full border-2 border-primary/15" />
            <div className="absolute inset-[15%] rounded-full border-2 border-primary/20" />
            <div className="absolute inset-[32%] rounded-full border-2 border-primary/25" />
            <span className="absolute top-1/2 left-1/2 flex size-6 -translate-x-1/2 -translate-y-1/2">
              <span className="absolute inline-flex size-full rounded-full bg-cta dn-ping" />
              <span className="relative inline-flex size-6 rounded-full border-4 border-white bg-cta" />
            </span>
            {[
              ["18%", "30%", "bg-primary"],
              ["70%", "22%", "bg-rose-500"],
              ["78%", "66%", "bg-primary"],
              ["28%", "74%", "bg-emerald-600"],
              ["52%", "12%", "bg-sky-600"],
            ].map(([left, top, color], i) => (
              <span key={i} className={`dn-float absolute size-4 rounded-full border-2 border-white ${color} shadow`} style={{ left, top, animationDelay: `${-i}s` }} />
            ))}
          </div>
        </Reveal>
      </section>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <section aria-labelledby="how" className="bg-muted/60">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <Reveal>
            <h2 id="how" className="mb-10 text-center text-3xl font-bold text-primary md:text-4xl">
              {h.howTitle}
            </h2>
          </Reveal>
          <div className="grid gap-10 lg:grid-cols-2">
            {[
              { title: h.howPeople, steps: h.people, Icon: HandHeart },
              { title: h.howShops, steps: h.shops, Icon: Store },
            ].map(({ title, steps, Icon }) => (
              <div key={title}>
                <h3 className="mb-4 flex items-center gap-2 text-xl font-semibold">
                  <Icon aria-hidden="true" className="size-6 text-primary" />
                  {title}
                </h3>
                <ol className="space-y-3">
                  {(["1", "2", "3"] as const).map((k, i) => (
                    <Reveal as="li" key={k} delay={i * 120} className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                        {new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en").format(i + 1)}
                      </span>
                      {steps[k]}
                    </Reveal>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href={href(locale, "/partner")} className={buttonVariants({ variant: "outline", size: "lg" })}>
              <Store aria-hidden="true" />
              {h.ctaListShop}
            </Link>
          </div>
        </div>
      </section>

      {/* ── DrishtiMart ──────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <Reveal className="grid items-center gap-8 md:grid-cols-2">
          <Photo name="opticalShelves" locale={locale} ratio={4 / 3} creditLabel={credit} className="rounded-3xl shadow-xl" />
          <div className="space-y-4">
            <p className="inline-flex items-center gap-2 rounded-full bg-cta/20 px-3 py-1 text-sm font-semibold text-cta-foreground">
              <ShoppingBag aria-hidden="true" className="size-4" />
              {t.nav.mart}
            </p>
            <h2 className="text-3xl font-bold text-primary">{h.martTitle}</h2>
            <p className="text-lg text-muted-foreground">{h.martBody}</p>
            <Link href={href(locale, "/mart")} className={buttonVariants({ variant: "cta", size: "lg" })}>
              {h.martCta}
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 pb-16">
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
            {articles.slice(0, 3).map((a, i) => (
              <Reveal as="li" key={a.slug} delay={i * 80}>
                <ArticleCard article={a} locale={locale} t={{ eyeHealth: t.eyeHealth, common: t.common }} />
              </Reveal>
            ))}
          </ul>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <Reveal className="flex flex-col overflow-hidden rounded-3xl border bg-card shadow-sm">
            <Photo name="eyeChart" locale={locale} ratio={16 / 9} creditLabel={credit} />
            <div className="flex flex-1 flex-col gap-3 p-6">
              <h2 className="flex items-center gap-2 text-xl font-bold text-primary">
                <Microscope aria-hidden="true" className="size-6" />
                {h.researchTitle}
              </h2>
              <p className="text-muted-foreground">{h.researchBody}</p>
              <Link href={href(locale, "/research")} className={buttonVariants({ variant: "outline", className: "mt-auto self-start" })}>
                {h.researchCta}
              </Link>
            </div>
          </Reveal>
          <Reveal delay={100} className="flex flex-col overflow-hidden rounded-3xl border bg-card shadow-sm">
            <Photo name="boyPortrait" locale={locale} ratio={16 / 9} creditLabel={credit} />
            <div className="flex flex-1 flex-col gap-3 p-6">
              <h2 className="flex items-center gap-2 text-xl font-bold text-primary">
                <BookOpenCheck aria-hidden="true" className="size-6" />
                {h.deviceTitle}
              </h2>
              <p className="text-muted-foreground">{h.deviceBody}</p>
              <Link href={href(locale, "/device")} className={buttonVariants({ variant: "outline", className: "mt-auto self-start" })}>
                {h.deviceCta}
              </Link>
            </div>
          </Reveal>
        </div>
      </div>

      {/* ── Support band ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-r from-primary to-teal-700 text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 md:grid-cols-[1fr_auto]">
          <Reveal className="space-y-3">
            <h2 className="flex items-center gap-2 text-3xl font-bold">
              <HandHeart aria-hidden="true" className="size-8 text-cta" />
              {h.supportTitle}
            </h2>
            <p className="max-w-2xl text-lg text-primary-foreground/85">{h.supportBody}</p>
          </Reveal>
          <Link href={href(locale, "/support-us")} className={buttonVariants({ variant: "cta", size: "lg" })}>
            {h.supportCta}
          </Link>
        </div>
      </section>
      <p className="mx-auto max-w-6xl px-4 py-3 text-xs text-muted-foreground">{h.photoNote}</p>
    </>
  );
}
