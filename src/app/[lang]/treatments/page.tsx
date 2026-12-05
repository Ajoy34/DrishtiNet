import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader } from "@/components/site/page-header";
import { WhereAvailable } from "@/components/treatments/where-available";
import { treatments } from "@/config/catalog";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getApprovedShopsAtBuild } from "@/lib/data/build-time";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/treatments", (t) => [t.treatments.title, t.treatments.intro]);

export default async function TreatmentsPage() {
  const [locale, t, built] = await Promise.all([getLocale(), getDictionary(), getApprovedShopsAtBuild()]);
  const tr = t.treatments;
  const builtSlugs = built.map((s) => s.slug);
  return (
    <>
      <PageHeader title={tr.title} intro={tr.intro} />
      <PageBody>
        <Notice variant="medical">
          <p>{tr.decideWithDoctor}</p>
          <p className="text-xs">{t.common.draftReview}</p>
        </Notice>
        <ul className="grid gap-6 md:grid-cols-2">
          {treatments.map((item) => (
            <li key={item.key} id={item.slug} className="flex flex-col gap-4 rounded-xl border bg-card p-6 shadow-sm">
              <h2 className="text-xl font-bold text-primary">{locale === "bn" ? item.nameBn : item.nameEn}</h2>
              <div>
                <h3 className="font-semibold">{tr.what}</h3>
                <p className="mt-1">{tr.items[item.key].what}</p>
              </div>
              <div>
                <h3 className="font-semibold">{tr.whoFor}</h3>
                <p className="mt-1">{tr.items[item.key].who}</p>
              </div>
              <div className="mt-auto border-t pt-4">
                <h3 className="mb-2 text-sm font-semibold">{tr.where}</h3>
                <WhereAvailable
                  treatment={item.key}
                  locale={locale}
                  labels={{ loading: t.common.loading, noneYet: tr.noneYet, error: t.common.error }}
                  builtSlugs={builtSlugs}
                />
              </div>
            </li>
          ))}
        </ul>
      </PageBody>
    </>
  );
}
