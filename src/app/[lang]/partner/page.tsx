import Link from "next/link";
import { BadgeCheck, CalendarClock, HeartHandshake, Package, Store, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { siteConfig } from "@/config/site";
import { href } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/partner", (t) => [t.partner.title, t.partner.intro]);

const benefitIcons = { listing: Store, customers: Users, verified: BadgeCheck, doctor: CalendarClock, supply: Package, camps: HeartHandshake };

export default async function PartnerPage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  const p = t.partner;
  const applyLink = (
    <Link href={href(locale, "/partner/apply")} className={buttonVariants({ variant: "cta", size: "lg" })}>
      {p.applyCta}
    </Link>
  );
  return (
    <>
      <PageHeader title={p.title} intro={p.intro}>
        {applyLink}
      </PageHeader>
      <PageBody>
        <section>
          <SectionTitle>{p.benefitsTitle}</SectionTitle>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(p.benefits) as (keyof typeof p.benefits)[]).map((key) => {
              const Icon = benefitIcons[key];
              return (
                <li key={key} className="space-y-2 rounded-xl border bg-card p-5 shadow-sm">
                  <Icon aria-hidden="true" className="size-6 text-primary" />
                  <h3 className="text-lg font-semibold">{p.benefits[key].title}</h3>
                  <p className="text-muted-foreground">{p.benefits[key].body}</p>
                </li>
              );
            })}
          </ul>
        </section>
        <section>
          <SectionTitle>{p.modelTitle}</SectionTitle>
          {/* Rendered from siteConfig.partnershipModel. */}
          <p className="text-lg">{p.models[siteConfig.partnershipModel]}</p>
          {siteConfig.partnershipModel === "commission" ? (
            <Notice variant="placeholder" className="mt-4">
              {p.ratePending}
            </Notice>
          ) : null}
        </section>
        <section>
          <SectionTitle>{p.stepsTitle}</SectionTitle>
          <ol className="grid gap-4 md:grid-cols-3">
            {(["apply", "review", "approved"] as const).map((step, i) => (
              <li key={step} className="flex items-start gap-3 rounded-xl border p-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                  {new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en").format(i + 1)}
                </span>
                <span className="pt-1">{p.steps[step]}</span>
              </li>
            ))}
          </ol>
          <div className="mt-8">{applyLink}</div>
        </section>
      </PageBody>
    </>
  );
}
