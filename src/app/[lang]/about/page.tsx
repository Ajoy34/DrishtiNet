import { CheckCircle2 } from "lucide-react";
import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { getDictionary } from "@/i18n/dictionaries";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/about", (t) => [t.about.title, t.about.intro]);

export default async function AboutPage() {
  const t = await getDictionary();
  const a = t.about;
  return (
    <>
      <PageHeader title={a.title} intro={a.intro} />
      <PageBody className="max-w-4xl">
        <section>
          <SectionTitle>{a.whatTitle}</SectionTitle>
          <ul className="space-y-3">
            {Object.entries(a.what).map(([key, text]) => (
              <li key={key} className="flex items-start gap-3">
                <CheckCircle2 aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
                {text}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <SectionTitle>{a.teamTitle}</SectionTitle>
          <Notice variant="placeholder">{a.teamPending}</Notice>
        </section>
      </PageBody>
    </>
  );
}
