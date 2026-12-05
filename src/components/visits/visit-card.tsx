import type { ReactNode } from "react";
import { CalendarDays, Clock, Stethoscope } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { DoctorVisit } from "@/lib/data/types";
import { formatDate, formatTaka, formatTime } from "@/lib/format";

/** Doctor name, qualification, BMDC number, date, time and fee. Everything shown is owner-entered. */
export function VisitCard({
  visit,
  locale,
  s,
  heading,
  children,
}: {
  visit: DoctorVisit;
  locale: Locale;
  s: Dictionary["shop"];
  /** Optional line above the doctor, e.g. the shop name on the network-wide list. */
  heading?: ReactNode;
  children?: ReactNode;
}) {
  const d = visit.doctor;
  return (
    <article className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
      {heading}
      <h3 className="flex items-center gap-2 text-lg font-semibold">
        <Stethoscope aria-hidden="true" className="size-5 text-primary" />
        {d.name}
      </h3>
      <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        {d.qualification ? (
          <div>
            <dt className="inline text-muted-foreground">{s.qualification}: </dt>
            <dd className="inline">{d.qualification}</dd>
          </div>
        ) : null}
        {d.specialty ? (
          <div>
            <dt className="inline text-muted-foreground">{s.specialty}: </dt>
            <dd className="inline">{d.specialty}</dd>
          </div>
        ) : null}
        {d.bmdcRegNo ? (
          <div>
            <dt className="inline text-muted-foreground">{s.bmdc}: </dt>
            <dd className="inline">{d.bmdcRegNo}</dd>
          </div>
        ) : null}
        <div>
          <dt className="inline text-muted-foreground">{s.fee}: </dt>
          <dd className="inline">{visit.fee != null ? formatTaka(visit.fee, null, locale) : s.feeAsk}</dd>
        </div>
      </dl>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-medium">
        <span className="flex items-center gap-1.5">
          <CalendarDays aria-hidden="true" className="size-4 text-primary" />
          {formatDate(visit.date, locale)}
        </span>
        {visit.startTime ? (
          <span className="flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-4 text-primary" />
            {formatTime(visit.startTime, locale)}
            {visit.endTime ? `–${formatTime(visit.endTime, locale)}` : ""}
          </span>
        ) : null}
      </p>
      {children}
    </article>
  );
}
