import type { ReactNode } from "react";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Camp } from "@/lib/data/types";
import { formatDate, formatNumber } from "@/lib/format";
import { osmLink } from "@/lib/links";
import { fill } from "@/lib/utils";

export const seatsLeft = (camp: Camp) => (camp.capacity != null ? Math.max(0, camp.capacity - camp.registeredCount) : null);

export function CampCard({ camp, locale, t, children }: { camp: Camp; locale: Locale; t: Pick<Dictionary, "camps" | "common">; children?: ReactNode }) {
  const left = seatsLeft(camp);
  return (
    <article className="space-y-3 rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg font-semibold">{camp.title[locale]}</h3>
        {camp.isDemo ? <Badge variant="demo">{t.common.demo}</Badge> : null}
      </div>
      <p className="flex items-center gap-2 font-medium text-primary">
        <CalendarDays aria-hidden="true" className="size-4" />
        {formatDate(camp.date, locale)}
      </p>
      <p className="flex items-start gap-2 text-sm">
        <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <span>
          {camp.address[locale]}
          {camp.lat != null && camp.lng != null ? (
            <>
              {" · "}
              <a href={osmLink(camp.lat, camp.lng)} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                {t.camps.viewMap}
              </a>
            </>
          ) : null}
        </span>
      </p>
      {camp.partner ? (
        <p className="text-sm text-muted-foreground">
          {t.camps.partner}: {camp.partner}
        </p>
      ) : null}
      {camp.services.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {camp.services.map((s) => (
            <li key={s} className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
              {t.camps.services[s]}
            </li>
          ))}
        </ul>
      ) : null}
      {camp.status === "upcoming" && left != null ? (
        <p className="flex items-center gap-2 text-sm font-medium">
          <Users aria-hidden="true" className="size-4" />
          {left > 0 ? fill(t.camps.seatsLeft, { n: formatNumber(left, locale) }) : t.camps.full}
        </p>
      ) : null}
      {children}
    </article>
  );
}
