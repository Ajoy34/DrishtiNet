import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { PrescriptionReader } from "@/components/guides/prescription-reader";
import {
  brandPrices,
  fittingSteps,
  lensDesigns,
  lensFeatures,
  lensMaterials,
  lensPrices,
  PRICES_CHECKED,
  priceSources,
  rxTerms,
  sampleRx,
  useCases,
  type LensKind,
} from "@/content/glasses";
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

        <nav aria-labelledby="toc" className="rounded-xl border bg-muted/50 p-4">
          <h2 id="toc" className="mb-2 text-sm font-semibold">
            {g.contents}
          </h2>
          <ol className="grid list-decimal gap-1 pl-5 text-sm sm:grid-cols-2">
            {[
              ["use", g.useTitle],
              ["rx", g.rxTitle],
              ["fit", g.fitTitle],
              ["designs", g.designs],
              ["materials", g.materials],
              ["features", g.features],
              ["prices", g.pricesTitle],
            ].map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="text-primary underline underline-offset-4">
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <section aria-labelledby="use" className="scroll-mt-20">
          <SectionTitle id="use">{g.useTitle}</SectionTitle>
          <ul className="grid gap-4 md:grid-cols-2">
            {useCases.map((u) => (
              <li key={u.id} className="space-y-2 rounded-xl border bg-card p-5 shadow-sm">
                <h3 className="text-lg font-semibold">{u.who[locale]}</h3>
                <p className="text-sm">
                  <span className="font-semibold text-primary">{g.useNeed}: </span>
                  {u.need[locale]}
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-primary">{g.useSuggest}: </span>
                  {u.suggest[locale]}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">{g.useNote}</p>
        </section>

        <section aria-labelledby="rx" className="scroll-mt-20 space-y-5">
          <SectionTitle id="rx">{g.rxTitle}</SectionTitle>
          <p>{g.rxIntro}</p>
          <p className="rounded-xl border-l-4 border-primary bg-secondary p-4 font-medium">{g.minusPlus}</p>

          <div>
            <h3 className="mb-2 font-semibold">{g.sampleTitle}</h3>
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full min-w-[480px] text-center text-sm" lang="en">
                <thead className="bg-muted">
                  <tr>
                    <th className="p-2">{g.eye}</th>
                    <th className="p-2">SPH</th>
                    <th className="p-2">CYL</th>
                    <th className="p-2">AXIS</th>
                    <th className="p-2">ADD</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {(["re", "le"] as const).map((eye) => (
                    <tr key={eye}>
                      <th scope="row" className="p-2">{eye === "re" ? "RE (OD)" : "LE (OS)"}</th>
                      <td className="p-2">{sampleRx[eye].sph}</td>
                      <td className="p-2">{sampleRx[eye].cyl || "—"}</td>
                      <td className="p-2">{sampleRx[eye].axis || "—"}</td>
                      <td className="p-2">{sampleRx[eye].add || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-1 text-xs text-muted-foreground" lang="en">PD {sampleRx.pd}</p>
          </div>

          <ul className="space-y-3">
            {rxTerms.map((r) => (
              <li key={r.term} className="grid gap-2 rounded-xl border bg-card p-4 md:grid-cols-[160px_1fr]">
                <div>
                  <p className="font-mono text-lg font-bold text-primary" lang="en">
                    {r.term}
                  </p>
                  <p className="text-sm text-muted-foreground">{r.aka[locale]}</p>
                </div>
                <div className="space-y-1">
                  <p>{r.meaning[locale]}</p>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold">{g.example}: </span>
                    {r.example[locale]}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <PrescriptionReader locale={locale} t={t.rx} cols={{ sph: "SPH", cyl: "CYL", axis: "AXIS", add: "ADD" }} />
        </section>

        <section aria-labelledby="fit" className="scroll-mt-20">
          <SectionTitle id="fit">{g.fitTitle}</SectionTitle>
          <ol className="space-y-3">
            {fittingSteps.map((step, i) => (
              <li key={step.en} className="flex items-start gap-3 rounded-xl border bg-card p-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                  {localDigits(String(i + 1), locale)}
                </span>
                <span className="pt-1">{step[locale]}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="designs" className="scroll-mt-20">
          <SectionTitle id="designs">{g.designs}</SectionTitle>
          <KindList items={lensDesigns} locale={locale} />
        </section>
        <section aria-labelledby="materials" className="scroll-mt-20">
          <SectionTitle id="materials">{g.materials}</SectionTitle>
          <KindList items={lensMaterials} locale={locale} />
        </section>
        <section aria-labelledby="features" className="scroll-mt-20">
          <SectionTitle id="features">{g.features}</SectionTitle>
          <KindList items={lensFeatures} locale={locale} />
        </section>

        <section aria-labelledby="prices" className="scroll-mt-20 space-y-4">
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
