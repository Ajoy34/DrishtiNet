import Link from "next/link";
import { MapPin, Store } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { href } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";

/**
 * Phase 1 home: hero only. Search bar, stats strip (from the database),
 * featured camp, articles, research and device cards come in Phase 2.
 */
export default async function HomePage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);

  return (
    <section className="bg-gradient-to-b from-secondary to-background">
      <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="max-w-2xl space-y-6">
          <h1 className="text-3xl font-bold tracking-tight text-balance text-primary md:text-5xl md:leading-tight">
            {t.home.heroTitle}
          </h1>
          <p className="text-lg text-muted-foreground md:text-xl">{t.home.heroSubtitle}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href={href(locale, "/find-a-shop")} className={buttonVariants({ size: "lg" })}>
              <MapPin aria-hidden="true" />
              {t.home.ctaFindShop}
            </Link>
            <Link href={href(locale, "/partner")} className={buttonVariants({ variant: "cta", size: "lg" })}>
              <Store aria-hidden="true" />
              {t.home.ctaListShop}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
