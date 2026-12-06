import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader } from "@/components/site/page-header";
import type { Locale } from "@/i18n/config";
import { formatDate } from "@/lib/format";
import { fill } from "@/lib/utils";

/** Date the legal drafts were last edited. Update when the text changes. */
const LEGAL_UPDATED = "2026-12-06";

export function LegalPage({
  locale,
  doc,
  labels,
}: {
  locale: Locale;
  doc: { title: string; intro: string; sections: { h: string; p: string }[] };
  labels: { draftNotice: string; lastUpdated: string };
}) {
  return (
    <>
      <PageHeader title={doc.title} intro={doc.intro} />
      <PageBody className="max-w-3xl space-y-8">
        <Notice variant="placeholder">{labels.draftNotice}</Notice>
        <p className="text-sm text-muted-foreground">{fill(labels.lastUpdated, { date: formatDate(Date.parse(LEGAL_UPDATED), locale, false) })}</p>
        {doc.sections.map((sec) => (
          <section key={sec.h}>
            <h2 className="mb-2 text-xl font-bold text-primary">{sec.h}</h2>
            <p>{sec.p}</p>
          </section>
        ))}
      </PageBody>
    </>
  );
}
