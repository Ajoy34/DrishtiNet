import Link from "next/link";
import { BookOpenCheck, Glasses, Microscope } from "lucide-react";
import { EyeCheckModes } from "@/components/guides/eye-chat-ai";
import { EyeCheckChat } from "@/components/guides/eye-check-chat";
import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { href } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { aiChatEnabled } from "@/lib/ai/config";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/eye-check", (t) => [t.helper.title, t.helper.intro]);

export default async function EyeCheckPage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  const h = t.helper;
  const more = [
    { path: "/eye-tests", label: t.nav.eyeTests, Icon: Microscope },
    { path: "/glasses-guide", label: t.nav.glassesGuide, Icon: Glasses },
    { path: "/research", label: h.researchLink, Icon: BookOpenCheck },
  ];
  return (
    <>
      <PageHeader title={h.title} intro={h.intro} />
      <PageBody>
        <Notice variant="medical">
          <p>{h.disclaimer}</p>
          <p className="text-xs">{t.guides.draft}</p>
        </Notice>

        {aiChatEnabled ? <EyeCheckModes locale={locale} guided={<EyeCheckChat locale={locale} />} /> : <EyeCheckChat locale={locale} />}

        <section aria-labelledby="how">
          <SectionTitle id="how">{h.howTitle}</SectionTitle>
          <p className="text-muted-foreground">{h.howBody}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {more.map(({ path, label, Icon }) => (
              <li key={path}>
                <Link href={`${href(locale, path)}/`} className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 font-medium text-primary hover:border-primary">
                  <Icon aria-hidden="true" className="size-4" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </PageBody>
    </>
  );
}
