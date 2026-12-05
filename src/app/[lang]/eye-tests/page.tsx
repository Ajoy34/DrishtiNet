import Link from "next/link";
import { CalendarCheck, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { eyeTestGroups, whenToTest } from "@/content/eye-tests";
import { href } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/eye-tests", (t) => [t.eyeTests.title, t.eyeTests.intro]);

export default async function EyeTestsPage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  const e = t.eyeTests;
  return (
    <>
      <PageHeader title={e.title} intro={e.intro} />
      <PageBody>
        <Notice variant="medical">
          <p>{t.eyeHealth.disclaimer}</p>
          <p className="text-xs">{t.guides.draft}</p>
        </Notice>

        <section aria-labelledby="when">
          <SectionTitle id="when">{e.whenTitle}</SectionTitle>
          <ul className="grid gap-3 md:grid-cols-2">
            {whenToTest.map((line) => (
              <li key={line.en} className="flex items-start gap-3 rounded-xl border bg-card p-4">
                <CalendarCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
                {line[locale]}
              </li>
            ))}
          </ul>
        </section>

        {eyeTestGroups.map((group) => (
          <section key={group.id} aria-labelledby={`g-${group.id}`}>
            <SectionTitle id={`g-${group.id}`}>{group.title[locale]}</SectionTitle>
            <ul className="space-y-4">
              {group.tests.map((test) => (
                <li key={test.id} id={test.id} className="space-y-3 rounded-xl border bg-card p-5 shadow-sm">
                  <h3 className="text-lg font-semibold">
                    {test.name[locale]} <span className="text-sm font-normal text-muted-foreground" lang="en">({test.device})</span>
                  </h3>
                  <dl className="grid gap-4 md:grid-cols-3">
                    <div>
                      <dt className="text-sm font-semibold text-primary">{e.what}</dt>
                      <dd className="mt-1">{test.what[locale]}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-semibold text-primary">{e.when}</dt>
                      <dd className="mt-1">{test.when[locale]}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-semibold text-primary">{e.how}</dt>
                      <dd className="mt-1">{test.how[locale]}</dd>
                    </div>
                  </dl>
                  <p className="flex flex-wrap items-center gap-1.5 text-sm">
                    <span className="text-muted-foreground">{e.where}:</span>
                    {test.availability.map((a) => (
                      <Badge key={a} variant="default">
                        {e.availability[a]}
                      </Badge>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <p className="text-sm text-muted-foreground">{e.whereNote}</p>
        <Link href={href(locale, "/find-a-shop")} className={buttonVariants({ variant: "outline" })}>
          <MapPin aria-hidden="true" />
          {e.findShop}
        </Link>
      </PageBody>
    </>
  );
}
