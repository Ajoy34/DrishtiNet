import { ArrowRight, ExternalLink } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CopyButton } from "@/components/research/copy-button";
import { JsonLd } from "@/components/site/json-ld";
import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { doiUrl, publications } from "@/content/publications";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { toApa, toBibtex } from "@/lib/citation";
import { formatDate } from "@/lib/format";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/research", (t) => [t.research.title, t.research.intro]);

export default async function ResearchPage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  const r = t.research;
  const featured = publications.find((p) => p.featured) ?? publications[0];
  const others = publications.filter((p) => p !== featured);
  const steps = [r.pipeline.image, r.pipeline.cv, r.pipeline.chat, r.pipeline.result];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ScholarlyArticle",
          headline: featured.title,
          author: featured.authors.map((name) => ({ "@type": "Person", name })),
          datePublished: featured.publishedOnline,
          publisher: { "@type": "Organization", name: featured.publisher },
          isPartOf: { "@type": "PublicationEvent", name: featured.venue, location: featured.location },
          sameAs: doiUrl(featured.doi),
          identifier: { "@type": "PropertyValue", propertyID: "DOI", value: featured.doi },
        }}
      />
      <PageHeader title={r.title} intro={r.intro} />
      <PageBody>
        <section aria-labelledby="featured" className="space-y-6 rounded-2xl border bg-card p-6 shadow-sm md:p-8">
          <p id="featured" className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            {r.featured}
          </p>
          <h2 className="text-2xl leading-snug font-bold text-balance text-primary md:text-3xl" lang="en">
            {featured.title}
          </h2>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground">{r.authors}</dt>
              <dd className="font-medium">{featured.authors.length ? featured.authors.join(", ") : <span className="italic">{r.authorsPending}</span>}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground">{r.venue}</dt>
              <dd lang="en">
                {featured.venue}, {featured.location}, {featured.conferenceDates}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{r.published}</dt>
              <dd>{formatDate(Date.parse(featured.publishedOnline), locale, false)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{r.doi}</dt>
              <dd>
                <a href={doiUrl(featured.doi)} className="break-all text-primary underline underline-offset-4" target="_blank" rel="noopener noreferrer">
                  {featured.doi}
                </a>
              </dd>
            </div>
          </dl>
          <div>
            <h3 className="mb-2 font-semibold">{r.abstract}</h3>
            {featured.abstract ? <p>{featured.abstract}</p> : <Notice variant="placeholder">{r.abstractPending}</Notice>}
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={doiUrl(featured.doi)} target="_blank" rel="noopener noreferrer" className={buttonVariants()}>
              <ExternalLink aria-hidden="true" />
              {r.readOnIeee}
            </a>
          </div>
          <div className="space-y-3 border-t pt-6">
            <h3 className="font-semibold">{r.citation}</h3>
            <div className="flex flex-wrap gap-2">
              <CopyButton text={toBibtex(featured)} label={r.copyBibtex} copiedLabel={r.copied} />
              <CopyButton text={toApa(featured)} label={r.copyApa} copiedLabel={r.copied} />
            </div>
            <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs" lang="en">
              {toBibtex(featured)}
            </pre>
          </div>
        </section>

        <section aria-labelledby="pipeline">
          <SectionTitle id="pipeline">{r.pipelineTitle}</SectionTitle>
          <ol className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
            {steps.map((step, i) => (
              <li key={step} className="flex items-center gap-2 md:flex-1">
                <span className="flex-1 rounded-xl border-2 border-primary/30 bg-secondary px-4 py-5 text-center font-semibold">
                  {step}
                </span>
                {i < steps.length - 1 ? <ArrowRight aria-hidden="true" className="hidden size-5 shrink-0 text-primary md:block" /> : null}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-muted-foreground">{r.pipelineNote}</p>
          <Notice variant="medical" className="mt-4">
            {r.screeningNote}
          </Notice>
        </section>

        <section aria-labelledby="more">
          <SectionTitle id="more">{r.more}</SectionTitle>
          {others.length ? (
            <ul className="space-y-3">
              {others.map((p) => (
                <li key={p.id}>
                  <a href={doiUrl(p.doi)} className="font-medium text-primary underline underline-offset-4" lang="en">
                    {p.title}
                  </a>
                  <span className="text-sm text-muted-foreground"> · {p.venueShort}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">{r.moreSoon}</p>
          )}
        </section>
      </PageBody>
    </>
  );
}
