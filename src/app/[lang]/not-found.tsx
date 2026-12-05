import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { href } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";

export default async function NotFound() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-primary">{t.common.notFoundTitle}</h1>
      <p className="mt-3 text-muted-foreground">{t.common.notFoundBody}</p>
      <Link href={href(locale)} className={buttonVariants({ className: "mt-8" })}>
        {t.common.backHome}
      </Link>
    </div>
  );
}
