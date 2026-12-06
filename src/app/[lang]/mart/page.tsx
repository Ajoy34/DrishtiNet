import { BadgeCheck, Banknote, PhoneCall, Stethoscope } from "lucide-react";
import { MartBanners, MartInfo } from "@/components/mart/mart-ads";
import { MartStore } from "@/components/mart/mart-store";
import { Photo } from "@/components/site/photo";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getApprovedShopsAtBuild } from "@/lib/data/build-time";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/mart", (t) => [`${t.mart.title}: ${t.mart.tagline}`, t.mart.intro]);

export default async function MartPage() {
  const [locale, t, built] = await Promise.all([getLocale(), getDictionary(), getApprovedShopsAtBuild()]);
  const m = t.mart;
  const promises = [
    { Icon: BadgeCheck, label: m.promises.fair },
    { Icon: Banknote, label: m.promises.cod },
    { Icon: PhoneCall, label: m.promises.call },
    { Icon: Stethoscope, label: m.promises.doctors },
  ];
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-background to-secondary">
        <div aria-hidden="true" className="dn-blob pointer-events-none absolute -top-20 right-10 size-72 rounded-full bg-cta/25 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-[1.2fr_1fr] md:py-14">
          <div className="space-y-4">
            <h1 className="dn-fade-up text-4xl font-bold text-primary md:text-5xl">{m.title}</h1>
            <p className="dn-fade-up text-xl font-semibold" style={{ animationDelay: "80ms" }}>
              {m.tagline}
            </p>
            <p className="dn-fade-up max-w-xl text-muted-foreground" style={{ animationDelay: "160ms" }}>
              {m.intro}
            </p>
            <ul className="dn-fade-up flex flex-wrap gap-2" style={{ animationDelay: "240ms" }}>
              {promises.map(({ Icon, label }) => (
                <li key={label} className="flex items-center gap-1.5 rounded-full border bg-background/80 px-3 py-1.5 text-sm font-medium shadow-sm">
                  <Icon aria-hidden="true" className="size-4 text-primary" />
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <Photo name="glassesRack" locale={locale} ratio={4 / 3} priority creditLabel={t.home.photoCredit} className="hidden rounded-3xl shadow-xl md:block" />
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-12 px-4 pb-16">
        <div className="pt-8">
          <MartBanners locale={locale} />
        </div>
        <MartStore locale={locale} t={{ mart: m, forms: t.forms, common: t.common }} builtSlugs={built.map((s) => s.slug)} />
        <MartInfo locale={locale} />
      </div>
    </>
  );
}
