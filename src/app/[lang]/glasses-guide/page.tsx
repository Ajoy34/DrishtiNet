import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { brandPrices, lensDesigns, lensFeatures, lensMaterials, lensPrices, PRICES_CHECKED, priceSources, type LensKind } from "@/content/glasses";
import type { Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { formatDate } from "@/lib/format";
import { metadataFor } from "@/lib/metadata";
import { fill } from "@/lib/utils";

export const generateMetadata = metadataFor("/glasses-guide", (t) => [t.glasses.title, t.glasses.intro]);

/** "৳350–800" with Bangla digits on the Bangla page. */
function localDigits(text: string, locale: Locale) {
  return locale === "bn" ? text.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]).replace("up to", "সর্বোচ্চ") : text;
}

function KindList({ items, locale }: { items: LensKind[]; locale: Locale }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {items.map((k) => (
        <li key={k.id} className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="font-semibold">{k.name[locale]}</h3>
          <p className="mt-1 text-muted-foreground">{k.forWhom[locale]}</p>
        </li>
      ))}
    </ul>
  );
}

function SourceRefs({ ids }: { ids: number[] }) {
  return (
    <>
      {ids.map((i) => (
        <sup key={i} className="ml-0.5">
          <a href={`#src-${i + 1}`} className="text-primary">
            [{i + 1}]
          </a>
        </sup>
      ))}
    </>
  );
}

export default async function GlassesGuidePage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  const g = t.glasses;
  return (
    <>
      <PageHeader title={g.title} intro={g.intro} />
      <PageBody>
        <Notice variant="info">
          <p>{g.prescriptionNote}</p>
          <p className="text-xs">{t.guides.draft}</p>
        </Notice>

        <section aria-labelledby="designs">
          <SectionTitle id="designs">{g.designs}</SectionTitle>
          <KindList items={lensDesigns} locale={locale} />
        </section>
        <section aria-labelledby="materials">
          <SectionTitle id="materials">{g.materials}</SectionTitle>
          <KindList items={lensMaterials} locale={locale} />
        </section>
        <section aria-labelledby="features">
          <SectionTitle id="features">{g.features}</SectionTitle>
          <KindList items={lensFeatures} locale={locale} />
        </section>

        <section aria-labelledby="prices" className="space-y-4">
          <SectionTitle id="prices">{g.pricesTitle}</SectionTitle>
          <Notice variant="warning">{fill(g.pricesNote, { date: formatDate(Date.parse(PRICES_CHECKED), locale, false) })}</Notice>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left">
                <tr>
                  <th className="p-3">{g.item}</th>
                  <th className="p-3">{g.range}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {lensPrices.map((row) => (
                  <tr key={row.id}>
                    <td className="p-3">{row.item[locale]}</td>
                    <td className="p-3 font-medium whitespace-nowrap">
                      {localDigits(row.range, locale)}
                      <SourceRefs ids={row.sources} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="pt-4 text-lg font-semibold">{g.brandsTitle}</h3>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-muted text-left">
                <tr>
                  <th className="p-3">{g.brand}</th>
                  <th className="p-3">{g.examples}</th>
                  <th className="p-3">{g.range}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {brandPrices.map((row) => (
                  <tr key={`${row.brand}-${row.examples.en}`}>
                    <td className="p-3 font-medium" lang="en">
                      {row.brand}
                    </td>
                    <td className="p-3">{row.examples[locale]}</td>
                    <td className="p-3">
                      {row.range ? (
                        <span className="font-medium whitespace-nowrap">
                          {localDigits(row.range, locale)}
                          <SourceRefs ids={row.sources} />
                        </span>
                      ) : (
                        <span className="text-muted-foreground">{g.noPrice}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">{g.notEndorsed}</p>
        </section>

        <section aria-labelledby="sources">
          <h2 id="sources" className="mb-2 font-semibold">
            {g.sources}
          </h2>
          <ol className="list-decimal space-y-1 pl-6 text-sm">
            {priceSources.map((s, i) => (
              <li key={s.url} id={`src-${i + 1}`}>
                <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="text-primary underline underline-offset-4" lang="en">
                  {s.name}
                </a>
              </li>
            ))}
          </ol>
        </section>
      </PageBody>
    </>
  );
}
