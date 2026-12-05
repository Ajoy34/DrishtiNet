"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AppointmentForm } from "@/components/forms/appointment-form";
import { Notice } from "@/components/site/notice";
import { VisitCard } from "@/components/visits/visit-card";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { useAsync } from "@/lib/use-async";

/** Live visiting-doctor schedule for one shop, with an appointment form per visit. */
export function ShopVisits({ shopId, locale, t }: { shopId: string; locale: Locale; t: Pick<Dictionary, "shop" | "forms" | "common"> }) {
  const [open, setOpen] = useState<string | null>(null);
  const { data, error, loading, retry } = useAsync(async () => {
    const { fetchUpcomingVisits } = await import("@/lib/data/client");
    return fetchUpcomingVisits(shopId);
  }, [shopId]);

  if (loading) return <p role="status" className="text-muted-foreground">{t.shop.loadingVisits}</p>;
  if (error)
    return (
      <Notice variant="warning">
        <p>{t.common.error}</p>
        <Button size="sm" variant="outline" onClick={retry}>
          {t.common.retry}
        </Button>
      </Notice>
    );
  if (!data?.length) return <p className="text-muted-foreground">{t.shop.noVisits}</p>;

  return (
    <div className="space-y-4">
      <ul className="space-y-4">
        {data.map((visit) => (
          <li key={visit.id}>
            <VisitCard visit={visit} locale={locale} s={t.shop}>
              {open === visit.id ? (
                <div className="space-y-3 border-t pt-4">
                  <h4 className="font-semibold">{t.shop.appointmentTitle}</h4>
                  <AppointmentForm shopId={shopId} visitId={visit.id} t={t.forms} s={t.shop} />
                </div>
              ) : (
                <Button variant="cta" size="sm" onClick={() => setOpen(visit.id)} aria-expanded={false}>
                  {t.shop.requestAppointment}
                </Button>
              )}
            </VisitCard>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">{t.shop.doctorDisclaimer}</p>
    </div>
  );
}
