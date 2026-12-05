import { Mail, Phone } from "lucide-react";
import { FundingForm } from "@/components/forms/funding-form";
import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { FundingUses } from "@/components/support/funding-uses";
import { siteConfig } from "@/config/site";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { metadataFor } from "@/lib/metadata";
import { formatBdMobile } from "@/lib/phone";

export const generateMetadata = metadataFor("/support-us", (t) => [t.support.title, t.support.intro]);

export default async function SupportUsPage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  const s = t.support;
  return (
    <>
      <PageHeader title={s.title} intro={s.intro} />
      <PageBody>
        <section>
          <SectionTitle>{s.usesTitle}</SectionTitle>
          <FundingUses locale={locale} s={s} />
        </section>
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <section className="rounded-2xl border bg-card p-6 shadow-sm md:p-8">
            <SectionTitle>{s.formTitle}</SectionTitle>
            <FundingForm t={t.forms} s={s} />
          </section>
          <div className="space-y-8">
            <section>
              <SectionTitle>{s.transparencyTitle}</SectionTitle>
              <p>{s.transparencyBody}</p>
              <Notice variant="placeholder" className="mt-4">
                {s.reportsPending}
              </Notice>
            </section>
            <section>
              <SectionTitle>{s.contactTitle}</SectionTitle>
              <ul className="space-y-2">
                <li>
                  <a href={`mailto:${siteConfig.contact.email}`} className="inline-flex items-center gap-2 break-all text-primary underline underline-offset-4">
                    <Mail aria-hidden="true" className="size-4 shrink-0" />
                    {siteConfig.contact.email}
                  </a>
                </li>
                <li>
                  <a href={`tel:${siteConfig.contact.phone}`} className="inline-flex items-center gap-2 text-primary underline underline-offset-4">
                    <Phone aria-hidden="true" className="size-4" />
                    {formatBdMobile(siteConfig.contact.phone)}
                  </a>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </PageBody>
    </>
  );
}
