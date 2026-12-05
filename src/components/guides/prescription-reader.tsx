"use client";

import { useId, useState } from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sampleRx } from "@/content/glasses";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { explainLine, explainPd, type RxLine, type RxNote } from "@/lib/rx";
import { fill } from "@/lib/utils";

type Strings = Dictionary["rx"];
const blank: RxLine = { sph: "", cyl: "", axis: "", add: "" };
const bnDigits = (s: string) => s.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

function noteText(n: RxNote, t: Strings, locale: Locale): string {
  const template = (t as Record<string, unknown>)[n.key];
  if (typeof template !== "string") return "";
  const values = Object.fromEntries(Object.entries(n.values ?? {}).map(([k, v]) => [k, locale === "bn" ? bnDigits(v) : v]));
  return fill(template, { ...values, level: n.level ? t.levels[n.level] : "" });
}

/** Type a prescription, get each number explained in plain words. Nothing is sent anywhere. */
export function PrescriptionReader({ locale, t, cols }: { locale: Locale; t: Strings; cols: { sph: string; cyl: string; axis: string; add: string } }) {
  const uid = useId();
  const [re, setRe] = useState<RxLine>(blank);
  const [le, setLe] = useState<RxLine>(blank);
  const [pd, setPd] = useState("");

  const eyes = [
    { id: "re", label: t.right, line: re, set: setRe },
    { id: "le", label: t.left, line: le, set: setLe },
  ] as const;
  const filled = (l: RxLine) => Object.values(l).some((v) => v.trim());
  const pdNote = explainPd(pd);
  const anyAdd = [re, le].some((l) => l.add.trim());

  return (
    <div className="space-y-5 rounded-2xl border-2 border-primary/30 bg-card p-5 shadow-sm md:p-6">
      <div>
        <h3 className="text-lg font-bold text-primary">{t.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{t.intro}</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="text-left">
              <th className="p-1" />
              {(["sph", "cyl", "axis", "add"] as const).map((c) => (
                <th key={c} className="p-1 font-semibold" lang="en">
                  {cols[c]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {eyes.map((eye) => (
              <tr key={eye.id}>
                <th scope="row" className="p-1 pr-3 text-left font-medium whitespace-nowrap">
                  {eye.label}
                </th>
                {(["sph", "cyl", "axis", "add"] as const).map((c) => (
                  <td key={c} className="p-1">
                    <Input
                      aria-label={`${eye.label} ${cols[c]}`}
                      inputMode="decimal"
                      className="h-10 w-24"
                      placeholder={c === "axis" ? "1–180" : "0.00"}
                      value={eye.line[c]}
                      onChange={(e) => eye.set((l) => ({ ...l, [c]: e.target.value }))}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <label htmlFor={`${uid}-pd`} className="text-sm font-medium">
            {t.pd}
          </label>
          <Input id={`${uid}-pd`} inputMode="decimal" className="h-10 w-28" placeholder="62" value={pd} onChange={(e) => setPd(e.target.value)} />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setRe(sampleRx.re);
            setLe(sampleRx.le);
            setPd(sampleRx.pd);
          }}
        >
          {t.tryExample}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => (setRe(blank), setLe(blank), setPd(""))}>
          {t.clear}
        </Button>
      </div>

      <div aria-live="polite" className="space-y-4">
        {!filled(re) && !filled(le) && !pd.trim() ? (
          <p className="text-sm text-muted-foreground">{t.empty}</p>
        ) : (
          <>
            {eyes.map((eye) =>
              filled(eye.line) ? (
                <div key={eye.id}>
                  <p className="mb-1 font-semibold">{eye.label}</p>
                  <ul className="space-y-1">
                    {explainLine(eye.line).map((n, i) => (
                      <li key={i} className="flex gap-2 text-sm">
                        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                        {noteText(n, t, locale)}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null,
            )}
            {pdNote ? <p className="text-sm">{noteText(pdNote, t, locale)}</p> : null}
            {anyAdd ? <p className="text-sm text-muted-foreground">{t.nearHint}</p> : null}
          </>
        )}
      </div>
    </div>
  );
}
