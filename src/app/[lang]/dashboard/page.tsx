import { DashboardHome } from "@/components/dashboard/dashboard-home";
import { getDictionary, getLocale } from "@/i18n/dictionaries";

export const metadata = { robots: { index: false } };

export default async function DashboardPage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  return <DashboardHome locale={locale} t={{ dash: t.dash, signIn: t.nav.signIn }} />;
}
