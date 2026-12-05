import Link from "next/link";
import { Glasses, ScanEye } from "lucide-react";
import { ArticleCard } from "@/components/articles/article-card";
import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { articleCategories, articles } from "@/content/eye-health";
import { href } from "@/i18n/config";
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
        <section aria-labelledby="guides">
          <SectionTitle id="guides">{t.guides.title}</SectionTitle>
          <ul className="grid gap-4 md:grid-cols-2">
            {[
              { path: "/eye-tests", Icon: ScanEye, title: t.eyeTests.title, body: t.eyeTests.card },
              { path: "/glasses-guide", Icon: Glasses, title: t.glasses.title, body: t.glasses.card },
            ].map(({ path, Icon, title, body }) => (
              <li key={path}>
                <Link href={href(locale, path)} className="flex h-full gap-4 rounded-xl border bg-card p-5 shadow-sm hover:border-primary">
                  <Icon aria-hidden="true" className="size-8 shrink-0 text-primary" />
                  <span>
                    <span className="block text-lg font-semibold">{title}</span>
                    <span className="mt-1 block text-muted-foreground">{body}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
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
