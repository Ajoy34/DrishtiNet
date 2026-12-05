import { Mail, MapPin, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { siteConfig } from "@/config/site";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { metadataFor } from "@/lib/metadata";
import { formatBdMobile } from "@/lib/phone";

export const generateMetadata = metadataFor("/contact", (t) => [t.contact.title, t.contact.intro]);

export default async function ContactPage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  const c = t.contact;
  return (
    <>
      <PageHeader title={c.title} intro={c.intro} />
      <PageBody>
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <section className="rounded-2xl border bg-card p-6 shadow-sm md:p-8">
            <SectionTitle>{c.formTitle}</SectionTitle>
            <EnquiryForm topic="contact" t={t.forms} sentText={c.sent} fields={["email"]} />
          </section>
          <aside className="space-y-6">
            <section>
              <SectionTitle>{c.details}</SectionTitle>
              <ul className="space-y-3">
                <li>
                  <a href={`tel:${siteConfig.contact.phone}`} className="inline-flex items-center gap-2 text-primary underline underline-offset-4">
                    <Phone aria-hidden="true" className="size-4" />
                    {formatBdMobile(siteConfig.contact.phone)}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${siteConfig.contact.email}`} className="inline-flex items-center gap-2 break-all text-primary underline underline-offset-4">
                    <Mail aria-hidden="true" className="size-4 shrink-0" />
                    {siteConfig.contact.email}
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" />
                  <span>{siteConfig.contact.address[locale]}</span>
                </li>
              </ul>
            </section>
            <Notice variant="medical">{c.medicalNote}</Notice>
          </aside>
        </div>
      </PageBody>
    </>
  );
}
