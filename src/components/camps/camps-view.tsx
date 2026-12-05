"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CampRegistrationForm } from "@/components/forms/camp-registration-form";
import { JsonLd } from "@/components/site/json-ld";
import { Notice } from "@/components/site/notice";
import { SectionTitle } from "@/components/site/page-header";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Camp } from "@/lib/data/types";
import { formatNumber } from "@/lib/format";
import { useAsync } from "@/lib/use-async";
import { CampCard, seatsLeft } from "./camp-card";

type Strings = Pick<Dictionary, "camps" | "common" | "forms">;

function eventJsonLd(camp: Camp, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: camp.title[locale],
    startDate: new Date(camp.date).toISOString(),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    isAccessibleForFree: true,
    location: { "@type": "Place", name: camp.address[locale], address: camp.address[locale] },
    organizer: { "@type": "Organization", name: "DrishtiNet" },
  };
}

/** Upcoming camps (with registration) and past camps (real results and photos only). */
export function CampsView({ locale, t }: { locale: Locale; t: Strings }) {
  const [open, setOpen] = useState<string | null>(null);
  const { data, error, loading, retry } = useAsync(async () => {
    const { fetchCamps } = await import("@/lib/data/client");
    return fetchCamps();
  });
  const c = t.camps;

  if (loading) return <p role="status" className="text-muted-foreground">{t.common.loading}</p>;
  if (error)
    return (
      <Notice variant="warning">
        <p>{t.common.error}</p>
        <Button size="sm" variant="outline" onClick={retry}>
          {t.common.retry}
        </Button>
      </Notice>
    );

  const startOfToday = new Date().setHours(0, 0, 0, 0);
  const upcoming = (data ?? []).filter((x) => x.status === "upcoming" && x.date >= startOfToday).sort((a, b) => a.date - b.date);
  const past = (data ?? []).filter((x) => x.status !== "cancelled" && (x.status === "closed" || x.date < startOfToday));

  return (
    <div className="space-y-12">
      <section aria-labelledby="upcoming">
        <SectionTitle id="upcoming">{c.upcoming}</SectionTitle>
        {upcoming.length === 0 ? (
          <p className="text-muted-foreground">{c.noUpcoming}</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {upcoming.map((camp) => {
              const left = seatsLeft(camp);
              return (
                <li key={camp.id}>
                  {!camp.isDemo ? <JsonLd data={eventJsonLd(camp, locale)} /> : null}
                  <CampCard camp={camp} locale={locale} t={t}>
                    {open === camp.id ? (
                      <div className="space-y-3 border-t pt-4">
                        <h4 className="font-semibold">{c.registerTitle}</h4>
                        <CampRegistrationForm campId={camp.id} t={t.forms} c={c} />
                      </div>
                    ) : left === 0 ? null : (
                      <Button variant="cta" size="sm" onClick={() => setOpen(camp.id)}>
                        {c.register}
                      </Button>
                    )}
                  </CampCard>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="past">
        <SectionTitle id="past">{c.past}</SectionTitle>
        {past.length === 0 ? (
          <p className="text-muted-foreground">{c.noPast}</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {past.map((camp) => (
              <li key={camp.id}>
                <CampCard camp={camp} locale={locale} t={t}>
                  {camp.results ? (
                    <dl className="grid grid-cols-3 gap-2 border-t pt-3 text-center">
                      {(["screened", "glassesGiven", "referrals"] as const).map((k) =>
                        camp.results?.[k] != null ? (
                          <div key={k}>
                            <dd className="text-2xl font-bold text-primary">{formatNumber(camp.results[k]!, locale)}</dd>
                            <dt className="text-xs text-muted-foreground">{c.results[k]}</dt>
                          </div>
                        ) : null,
                      )}
                    </dl>
                  ) : null}
                  {camp.photos.length ? (
                    <ul className="grid grid-cols-3 gap-2">
                      {camp.photos.slice(0, 6).map((src, i) => (
                        <li key={src}>
                          {/* eslint-disable-next-line @next/next/no-img-element -- Storage URLs on static hosting */}
                          <img src={src} alt={`${camp.title[locale]} (${i + 1})`} loading="lazy" decoding="async" className="aspect-square w-full rounded-md object-cover" />
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </CampCard>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
