"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle, Check, MapPin, Phone, RotateCcw, CalendarDays, Lightbulb } from "lucide-react";
import { LogoMark } from "@/components/layout/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  ages,
  assess,
  durations,
  redFlags,
  risks,
  specialists,
  symptoms,
  ui,
  urgencyText,
  type Age,
  type Duration,
  type Match,
  type Option,
  type RiskId,
  type SymptomId,
  type Urgency,
} from "@/content/eye-check";
import { eyeTestGroups } from "@/content/eye-tests";
import { href, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

type Step = "age" | "flags" | "symptoms" | "duration" | "risks" | "result" | "emergency";

const testNames = new Map(eyeTestGroups.flatMap((g) => g.tests).map((t) => [t.id, t.name]));

const urgencyTone: Record<Urgency, string> = {
  emergency: "bg-destructive text-white",
  soon: "bg-cta text-cta-foreground",
  routine: "bg-primary/15 text-primary",
};

function Bot({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 motion-safe:animate-[dn-fade-up_.35s_ease-out]">
      <LogoMark className="mt-0.5 size-8" />
      <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-secondary px-4 py-3 shadow-sm">{children}</div>
    </div>
  );
}

function Me({ children }: { children: ReactNode }) {
  return (
    <div className="flex justify-end motion-safe:animate-[dn-fade-up_.25s_ease-out]">
      <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-primary-foreground shadow-sm">{children}</div>
    </div>
  );
}

function Chips<T extends string>({
  options,
  locale,
  selected,
  onPick,
}: {
  options: Option<T>[];
  locale: Locale;
  selected?: T[];
  onPick: (id: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 pl-10">
      {options.map((o) => {
        const on = selected?.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={selected ? on : undefined}
            onClick={() => onPick(o.id)}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-4 py-2 text-left text-sm font-medium transition",
              on ? "border-primary bg-primary text-primary-foreground" : "border-primary/30 bg-card hover:border-primary hover:bg-secondary",
            )}
          >
            {on ? <Check aria-hidden="true" className="size-4 shrink-0" /> : null}
            {o.label[locale]}
          </button>
        );
      })}
    </div>
  );
}

function Typing({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2.5" role="status" aria-label={label}>
      <LogoMark className="size-8" />
      <div className="flex gap-1 rounded-2xl rounded-tl-sm bg-secondary px-4 py-4">
        {[0, 150, 300].map((d) => (
          <span key={d} className="size-2 rounded-full bg-primary/60 motion-safe:animate-bounce" style={{ animationDelay: `${d}ms` }} />
        ))}
      </div>
    </div>
  );
}

function ResultCard({ m, locale, index }: { m: Match; locale: Locale; index: number }) {
  const s = specialists[m.specialist];
  return (
    <li className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-bold text-primary">
          {index + 1}. {m.condition.name[locale]}
        </h3>
        <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", urgencyTone[m.urgency])}>{urgencyText[m.urgency][locale]}</span>
      </div>
      <p className="text-sm">{m.condition.about[locale]}</p>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-semibold text-muted-foreground">{ui.whoToSee[locale]}</dt>
          <dd className="mt-0.5 font-medium">{s.name[locale]}</dd>
          <dd className="text-muted-foreground">{s.where[locale]}</dd>
        </div>
        <div>
          <dt className="font-semibold text-muted-foreground">{ui.tests[locale]}</dt>
          <dd className="mt-1 flex flex-wrap gap-1.5">
            {m.condition.tests.map((id) => (
              <Link key={id} href={`${href(locale, "/eye-tests")}/#${id}`} className="rounded-md bg-secondary px-2 py-0.5 text-primary hover:underline">
                {testNames.get(id)?.[locale] ?? id}
              </Link>
            ))}
          </dd>
        </div>
      </dl>
      {m.condition.tip ? (
        <p className="flex gap-2 rounded-lg bg-cta/10 p-3 text-sm">
          <Lightbulb aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-cta-foreground" />
          <span>
            <span className="font-semibold">{ui.tip[locale]}: </span>
            {m.condition.tip[locale]}
          </span>
        </p>
      ) : null}
    </li>
  );
}

/** Chat-style question flow. Everything runs in the browser; nothing is sent or stored. */
export function EyeCheckChat({ locale }: { locale: Locale }) {
  const [step, setStep] = useState<Step>("age");
  const [typing, setTyping] = useState(false);
  const [age, setAge] = useState<Age | null>(null);
  const [flags, setFlags] = useState<string[]>([]);
  const [picked, setPicked] = useState<SymptomId[]>([]);
  const [duration, setDuration] = useState<Duration | null>(null);
  const [riskList, setRiskList] = useState<RiskId[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Not on first load: only follow the conversation once it has started.
    if (step !== "age" || typing) endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [step, typing]);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const go = (next: Step) => {
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setStep(next);
    }, 550);
  };
  const toggle = <T,>(list: T[], id: T) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const restart = () => {
    setAge(null);
    setFlags([]);
    setPicked([]);
    setDuration(null);
    setRiskList([]);
    setStep("age");
  };

  const order: Step[] = ["age", "flags", "symptoms", "duration", "risks", "result"];
  const reached = (s: Step) => step === "emergency" ? order.indexOf(s) <= 1 : order.indexOf(step) >= order.indexOf(s);
  const past = (s: Step) => reached(s) && step !== s;
  const label = <T extends string>(opts: Option<T>[], ids: T[]) => opts.filter((o) => ids.includes(o.id)).map((o) => o.label[locale]).join(", ");

  const matches = step === "result" && age && duration ? assess({ age, symptoms: picked, duration, risks: riskList }) : [];
  const sudden = duration === "sudden" && matches.some((m) => m.condition.core.some((c) => picked.includes(c)));

  return (
    <div className="space-y-4 rounded-2xl border-2 border-primary/20 bg-card p-4 shadow-sm md:p-6" aria-live="polite">
      <Bot>
        <p>{ui.hello[locale]}</p>
      </Bot>

      <Bot>
        <p className="font-medium">{ui.askAge[locale]}</p>
      </Bot>
      {step === "age" && !typing ? (
        <Chips options={ages} locale={locale} onPick={(id) => { setAge(id); go("flags"); }} />
      ) : null}
      {past("age") && age ? <Me>{label(ages, [age])}</Me> : null}

      {reached("flags") ? (
        <>
          <Bot>
            <p className="font-medium">{ui.askFlags[locale]}</p>
          </Bot>
          {step === "flags" && !typing ? (
            <div className="space-y-3">
              <Chips options={redFlags.filter((f) => f.id !== "white_pupil" || age === "child")} locale={locale} selected={flags} onPick={(id) => setFlags((l) => toggle(l, id))} />
              <div className="flex flex-wrap gap-2 pl-10">
                {flags.length ? (
                  <Button className="bg-destructive text-white hover:bg-destructive/90" onClick={() => go("emergency")}>{ui.done[locale]}</Button>
                ) : (
                  <Button onClick={() => go("symptoms")}>{ui.none[locale]}</Button>
                )}
              </div>
            </div>
          ) : null}
          {past("flags") ? <Me>{flags.length ? label(redFlags, flags) : ui.none[locale]}</Me> : null}
        </>
      ) : null}

      {step === "emergency" && !typing ? (
        <div className="space-y-3 rounded-xl border-2 border-destructive bg-destructive/10 p-4 motion-safe:animate-[dn-fade-up_.35s_ease-out]" role="alert">
          <p className="flex items-center gap-2 text-lg font-bold text-destructive">
            <AlertTriangle aria-hidden="true" className="size-6" />
            {ui.emergencyTitle[locale]}
          </p>
          <p>{ui.emergencyBody[locale]}</p>
          {flags.includes("chemical") ? <p className="font-semibold">{ui.chemicalTip[locale]}</p> : null}
          <p className="text-sm text-muted-foreground">{specialists.emergency.where[locale]}</p>
          <div className="flex flex-wrap gap-2">
            <a href="tel:999" className={buttonVariants({ className: "bg-destructive text-white hover:bg-destructive/90" })}>
              <Phone aria-hidden="true" />
              {ui.call999[locale]}
            </a>
            <Link href={`${href(locale, "/find-a-shop")}/?mode=near`} className={buttonVariants({ variant: "outline", className: "h-auto min-h-9 py-2 whitespace-normal" })}>
              <MapPin aria-hidden="true" />
              {ui.findNear[locale]}
            </Link>
          </div>
        </div>
      ) : null}

      {reached("symptoms") && step !== "emergency" ? (
        <>
          <Bot>
            <p className="font-medium">{ui.askSymptoms[locale]}</p>
          </Bot>
          {step === "symptoms" && !typing ? (
            <div className="space-y-3">
              <Chips
                options={symptoms.filter((s) => s.id !== "close" || age === "child")}
                locale={locale}
                selected={picked}
                onPick={(id) => setPicked((l) => toggle(l, id))}
              />
              <div className="pl-10">
                <Button disabled={!picked.length} onClick={() => go("duration")}>
                  {ui.done[locale]}
                </Button>
              </div>
            </div>
          ) : null}
          {past("symptoms") ? <Me>{label(symptoms, picked)}</Me> : null}
        </>
      ) : null}

      {reached("duration") && step !== "emergency" ? (
        <>
          <Bot>
            <p className="font-medium">{ui.askDuration[locale]}</p>
          </Bot>
          {step === "duration" && !typing ? (
            <Chips options={durations} locale={locale} onPick={(id) => { setDuration(id); go("risks"); }} />
          ) : null}
          {past("duration") && duration ? <Me>{label(durations, [duration])}</Me> : null}
        </>
      ) : null}

      {reached("risks") && step !== "emergency" ? (
        <>
          <Bot>
            <p className="font-medium">{ui.askRisks[locale]}</p>
          </Bot>
          {step === "risks" && !typing ? (
            <div className="space-y-3">
              <Chips options={risks} locale={locale} selected={riskList} onPick={(id) => setRiskList((l) => toggle(l, id))} />
              <div className="pl-10">
                <Button onClick={() => go("result")}>{riskList.length ? ui.done[locale] : ui.none[locale]}</Button>
              </div>
            </div>
          ) : null}
          {past("risks") ? <Me>{riskList.length ? label(risks, riskList) : ui.none[locale]}</Me> : null}
        </>
      ) : null}

      {step === "result" && !typing ? (
        <div className="space-y-3 motion-safe:animate-[dn-fade-up_.35s_ease-out]">
          <Bot>
            <p className="font-medium">{matches.length ? ui.resultIntro[locale] : ui.noMatch[locale]}</p>
            {sudden ? <p className="mt-2 text-sm font-semibold text-destructive">{ui.suddenNote[locale]}</p> : null}
          </Bot>
          {matches.length ? (
            <ol className="space-y-3 md:pl-10">
              {matches.map((m, i) => (
                <ResultCard key={m.condition.id} m={m} locale={locale} index={i} />
              ))}
            </ol>
          ) : null}
          <div className="flex flex-wrap gap-2 md:pl-10">
            <Link href={`${href(locale, "/find-a-shop")}/?mode=near`} className={buttonVariants({ className: "h-auto min-h-9 py-2 whitespace-normal" })}>
              <MapPin aria-hidden="true" />
              {ui.findNear[locale]}
            </Link>
            <Link href={`${href(locale, "/doctor-visits")}/`} className={buttonVariants({ variant: "outline" })}>
              <CalendarDays aria-hidden="true" />
              {ui.doctorVisits[locale]}
            </Link>
          </div>
        </div>
      ) : null}

      {typing ? <Typing label={ui.thinking[locale]} /> : null}

      <div ref={endRef} className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
        <span>{ui.privacy[locale]}</span>
        {step !== "age" ? (
          <Button variant="ghost" size="sm" onClick={restart}>
            <RotateCcw aria-hidden="true" />
            {ui.restart[locale]}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
