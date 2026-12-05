import { Baby, CircleDot, Eye, Glasses, Sparkles, Stethoscope, type LucideIcon } from "lucide-react";
import { services, type ServiceKey } from "@/config/catalog";
import type { Locale } from "@/i18n/config";

const icons: Record<ServiceKey, LucideIcon> = {
  prescription_glasses: Glasses,
  fashion_frames: Sparkles,
  contact_lenses: CircleDot,
  eye_test: Eye,
  doctor_visit: Stethoscope,
  kids_eyewear: Baby,
};

export const serviceName = (key: ServiceKey, locale: Locale) => {
  const s = services.find((x) => x.key === key);
  return s ? (locale === "bn" ? s.nameBn : s.nameEn) : key;
};

export function ServiceIcon({ service, className }: { service: ServiceKey; className?: string }) {
  const Icon = icons[service];
  return <Icon aria-hidden="true" className={className ?? "size-4"} />;
}

/** Icon chips with visible names (icons alone are not accessible enough). */
export function ServiceList({ list, locale, compact = false }: { list: ServiceKey[]; locale: Locale; compact?: boolean }) {
  if (list.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {list.map((key) => (
        <li
          key={key}
          className={`inline-flex items-center gap-1.5 rounded-full bg-secondary text-secondary-foreground ${compact ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"}`}
        >
          <ServiceIcon service={key} className={compact ? "size-3.5" : "size-4"} />
          {serviceName(key, locale)}
        </li>
      ))}
    </ul>
  );
}
