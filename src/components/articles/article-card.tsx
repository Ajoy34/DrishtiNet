import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Article } from "@/content/eye-health";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

export function ArticleCard({ article, locale, t }: { article: Article; locale: Locale; t: Pick<Dictionary, "eyeHealth" | "common"> }) {
  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border bg-card p-5 shadow-sm">
      <p className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        <BookOpen aria-hidden="true" className="size-4" />
        {t.eyeHealth.categories[article.category]}
      </p>
      <h3 className="text-lg leading-snug font-semibold">
        <Link href={href(locale, `/eye-health/${article.slug}`)} className="hover:text-primary hover:underline">
          {article.title[locale]}
        </Link>
      </h3>
      <div className="mt-auto">
        {article.status === "draft" ? <Badge variant="warning">{t.eyeHealth.notReviewed}</Badge> : null}
      </div>
    </article>
  );
}
