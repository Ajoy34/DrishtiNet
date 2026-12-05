import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/site/notice";
import { articles, findArticle } from "@/content/eye-health";
import { href, isLocale } from "@/i18n/config";
import { getDictionaryFor } from "@/i18n/dictionaries";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/eye-health/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const article = findArticle(slug);
  if (!isLocale(lang) || !article) return {};
  return {
    ...pageMetadata(lang, `/eye-health/${slug}`, article.title[lang]),
    // Drafts stay out of search results until a doctor has reviewed them.
    robots: article.status === "draft" ? { index: false } : undefined,
  };
}

export default async function ArticlePage({ params }: PageProps<"/[lang]/eye-health/[slug]">) {
  const { lang, slug } = await params;
  const article = findArticle(slug);
  if (!isLocale(lang) || !article) notFound();
  const t = await getDictionaryFor(lang);
  const e = t.eyeHealth;
  const { default: Body } = await import(`@/content/eye-health/${slug}.${lang}.mdx`);

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link href={href(lang, "/eye-health")} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden="true" className="size-4" />
        {e.back}
      </Link>
      <p className="mt-6 text-sm font-medium text-muted-foreground">{e.categories[article.category]}</p>
      <h1 className="mt-1 text-3xl font-bold text-balance text-primary md:text-4xl">{article.title[lang]}</h1>

      <dl className="mt-6 grid gap-2 rounded-xl border bg-muted/50 p-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">{e.author}</dt>
          <dd className="font-medium">{article.author ?? e.pending}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{e.reviewedBy}</dt>
          <dd className="font-medium">{article.reviewedBy ?? <Badge variant="warning">{e.notReviewed}</Badge>}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{e.lastReviewed}</dt>
          <dd className="font-medium">{article.lastReviewed ? formatDate(Date.parse(article.lastReviewed), lang, false) : e.pending}</dd>
        </div>
      </dl>

      <div className="mt-8 text-lg">
        <Body />
      </div>

      <footer className="mt-12 space-y-6">
        <Notice variant="medical">{e.disclaimer}</Notice>
        <Link href={href(lang, "/find-a-shop")} className={buttonVariants({ variant: "outline" })}>
          <MapPin aria-hidden="true" />
          {e.findShop}
        </Link>
      </footer>
    </article>
  );
}
