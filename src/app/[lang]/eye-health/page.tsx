import { ArticleCard } from "@/components/articles/article-card";
import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { articleCategories, articles } from "@/content/eye-health";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/eye-health", (t) => [t.eyeHealth.title, t.eyeHealth.intro]);

export default async function EyeHealthPage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <>
      <PageHeader title={t.eyeHealth.title} intro={t.eyeHealth.intro} />
      <PageBody>
        <Notice variant="medical">{t.eyeHealth.disclaimer}</Notice>
        {articleCategories.map((cat) => {
          const list = articles.filter((a) => a.category === cat);
          if (!list.length) return null;
          return (
            <section key={cat} aria-labelledby={`cat-${cat}`}>
              <SectionTitle id={`cat-${cat}`}>{t.eyeHealth.categories[cat]}</SectionTitle>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((a) => (
                  <li key={a.slug}>
                    <ArticleCard article={a} locale={locale} t={{ eyeHealth: t.eyeHealth, common: t.common }} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </PageBody>
    </>
  );
}
