import { AdminDashboard } from "@/components/dashboard/admin/admin-pages";
import { adminStrings } from "@/components/dashboard/strings";
import { getDictionary, getLocale } from "@/i18n/dictionaries";

export const metadata = { robots: { index: false } };

export default async function Page() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  return <AdminDashboard section="applications" locale={locale} t={adminStrings(t)} />;
}
