import { AlertTriangle, CheckCircle2, Circle } from "lucide-react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Notice } from "@/components/site/notice";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { getDictionary } from "@/i18n/dictionaries";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/device", (t) => [t.device.title, t.device.label]);

const roadmap = ["prototype", "pilot", "validation", "approval"] as const;

export default async function DevicePage() {
  const t = await getDictionary();
  const d = t.device;
  return (
    <>
      <PageHeader title={d.title} intro={d.intro}>
        <p className="inline-flex items-center gap-2 rounded-lg border-2 border-cta bg-cta/15 px-4 py-2 font-semibold">
          <AlertTriangle aria-hidden="true" className="size-5" />
          {d.label}
        </p>
      </PageHeader>
      <PageBody>
        <div className="grid gap-8 md:grid-cols-2">
          <section>
            <SectionTitle>{d.problemTitle}</SectionTitle>
            <p>{d.problemBody}</p>
          </section>
          <section>
            <SectionTitle>{d.howTitle}</SectionTitle>
            <Notice variant="placeholder">{d.howBody}</Notice>
          </section>
        </div>

        <section>
          <SectionTitle>{d.stageTitle}</SectionTitle>
          <Notice variant="warning">{d.stageBody}</Notice>
        </section>

        <section>
          <SectionTitle>{d.mediaTitle}</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex aspect-video items-center justify-center rounded-xl border border-dashed bg-muted text-sm text-muted-foreground">
                {t.common.photoPlaceholder}
              </div>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle>{d.roadmapTitle}</SectionTitle>
          <ol className="space-y-3">
            {roadmap.map((step, i) => (
              <li key={step} className="flex items-center gap-3 rounded-lg border p-4">
                {i === 0 ? <CheckCircle2 aria-hidden="true" className="size-5 text-primary" /> : <Circle aria-hidden="true" className="size-5 text-muted-foreground" />}
                <span className="font-medium">{d.roadmap[step]}</span>
                <span className="ml-auto text-sm text-muted-foreground">{i === 0 ? d.now : d.planned}</span>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-muted-foreground">{d.roadmapNote}</p>
        </section>

        <section className="rounded-2xl border bg-card p-6 shadow-sm md:p-8">
          <SectionTitle>{d.partnerTitle}</SectionTitle>
          <p className="mb-6 text-muted-foreground">{d.partnerBody}</p>
          <EnquiryForm topic="device_pilot" t={t.forms} sentText={d.sent} fields={["org", "email"]} />
        </section>
      </PageBody>
    </>
  );
}
