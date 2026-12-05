import { DashboardHome } from "@/components/dashboard/dashboard-home";
import { isLocale } from "@/i18n/config";
import { getDictionary, getDictionaryFor, getLocale } from "@/i18n/dictionaries";

export const generateMetadata = async ({ params }: { params: Promise<{ lang: string }> }) => {
  const { lang } = await params;
  const t = await getDictionaryFor(isLocale(lang) ? lang : "bn");
  return { title: t.dash.title, robots: { index: false } };
};

export default async function DashboardPage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  return <DashboardHome locale={locale} t={{ dash: t.dash, signIn: t.nav.signIn }} />;
}
