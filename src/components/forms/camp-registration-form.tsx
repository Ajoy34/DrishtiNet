"use client";

import { useId, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import type { Dictionary } from "@/i18n/dictionaries";
import { checkName, checkPhone, checkRequired } from "@/lib/validation";
import { Field, fieldAria, focusFirstError, SentMessage, SubmitRow, useSubmission, type Errors, type FormStrings } from "./field";

type Key = "name" | "phone" | "ageGroup" | "area";
const ageGroups = ["child", "teen", "adult", "senior"] as const;

/** Camp registration: name, phone, age group, area only (no NID or health data). */
export function CampRegistrationForm({ campId, t, c }: { campId: string; t: FormStrings; c: Dictionary["camps"] }) {
  const uid = useId();
  const [values, setValues] = useState<Record<Key, string>>({ name: "", phone: "", ageGroup: "", area: "" });
  const [errors, setErrors] = useState<Errors<Key>>({});
  const { status, run } = useSubmission();
  const set = (k: Key) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const id = (k: Key) => `${uid}-${k}`;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const phone = checkPhone(values.phone);
    const next: Errors<Key> = {
      name: checkName(values.name) ?? undefined,
      phone: phone.error ?? undefined,
      ageGroup: values.ageGroup ? undefined : "required",
      area: checkRequired(values.area) ?? undefined,
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return focusFirstError(e.currentTarget as HTMLFormElement);
    await run(async () => {
      const { submitCampRegistration } = await import("@/lib/data/client");
      await submitCampRegistration(campId, {
        name: values.name.trim(),
        phone: phone.e164!,
        ageGroup: values.ageGroup,
        area: values.area.trim(),
      });
    });
  }

  if (status === "sent") return <SentMessage title={t.sentTitle} body={c.registered} />;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={id("name")} label={t.name} error={errors.name} t={t}>
          <Input {...fieldAria(id("name"), errors.name)} autoComplete="name" value={values.name} onChange={set("name")} maxLength={80} />
        </Field>
        <Field id={id("phone")} label={t.phone} error={errors.phone} t={t}>
          <Input {...fieldAria(id("phone"), errors.phone)} type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={set("phone")} placeholder="01XXXXXXXXX" />
        </Field>
        <Field id={id("ageGroup")} label={c.ageGroup} error={errors.ageGroup} t={t}>
          <NativeSelect {...fieldAria(id("ageGroup"), errors.ageGroup)} value={values.ageGroup} onChange={set("ageGroup")}>
            <option value="">—</option>
            {ageGroups.map((a) => (
              <option key={a} value={a}>
                {c.ages[a]}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field id={id("area")} label={t.area} error={errors.area} t={t}>
          <Input {...fieldAria(id("area"), errors.area)} value={values.area} onChange={set("area")} maxLength={120} />
        </Field>
      </div>
      <p className="text-xs text-muted-foreground">{c.noSensitive}</p>
      <SubmitRow status={status} t={t} label={c.register} />
    </form>
  );
}
