"use client";

import { useId, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { Dictionary } from "@/i18n/dictionaries";
import { checkEmail, checkMessage, checkName, checkPhone } from "@/lib/validation";
import { Field, fieldAria, focusFirstError, SentMessage, SubmitRow, useSubmission, type Errors, type FormStrings } from "./field";

type Key = "name" | "email" | "org" | "phone" | "amountRange" | "message";
const empty: Record<Key, string> = { name: "", email: "", org: "", phone: "", amountRange: "", message: "" };

/** Funding / partnership enquiry (collection `fundingEnquiries`). No payments in v1. */
export function FundingForm({ t, s }: { t: FormStrings; s: Dictionary["support"] }) {
  const uid = useId();
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Errors<Key>>({});
  const { status, run, reset } = useSubmission();
  const set = (k: Key) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const id = (k: Key) => `${uid}-${k}`;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const phone = values.phone.trim() ? checkPhone(values.phone) : { e164: null, error: null };
    const next: Errors<Key> = {
      name: checkName(values.name) ?? undefined,
      email: checkEmail(values.email) ?? undefined,
      phone: phone.error ?? undefined,
      message: checkMessage(values.message) ?? undefined,
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return focusFirstError(e.currentTarget as HTMLFormElement);
    await run(async () => {
      const { submitFundingEnquiry } = await import("@/lib/data/client");
      await submitFundingEnquiry({
        name: values.name.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
        org: values.org.trim() || undefined,
        phone: phone.e164 ?? undefined,
        amountRange: values.amountRange || undefined,
      });
    });
  }

  if (status === "sent") {
    return <SentMessage title={t.sentTitle} body={s.sent} again={t.sendAnother} onAgain={() => (setValues(empty), reset())} />;
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={id("name")} label={t.name} error={errors.name} t={t}>
          <Input {...fieldAria(id("name"), errors.name)} autoComplete="name" value={values.name} onChange={set("name")} maxLength={80} />
        </Field>
        <Field id={id("org")} label={t.org} optionalLabel={t.optional} t={t}>
          <Input {...fieldAria(id("org"))} autoComplete="organization" value={values.org} onChange={set("org")} maxLength={120} />
        </Field>
        <Field id={id("email")} label={t.email} error={errors.email} t={t}>
          <Input {...fieldAria(id("email"), errors.email)} type="email" autoComplete="email" value={values.email} onChange={set("email")} />
        </Field>
        <Field id={id("phone")} label={t.phone} optionalLabel={t.optional} error={errors.phone} t={t}>
          <Input {...fieldAria(id("phone"), errors.phone)} type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={set("phone")} />
        </Field>
        <Field id={id("amountRange")} label={s.amount} optionalLabel={t.optional} t={t}>
          <NativeSelect {...fieldAria(id("amountRange"))} value={values.amountRange} onChange={set("amountRange")}>
            <option value="">—</option>
            {Object.entries(s.amounts).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>
      <Field id={id("message")} label={t.message} error={errors.message} t={t}>
        <Textarea {...fieldAria(id("message"), errors.message)} value={values.message} onChange={set("message")} maxLength={2000} />
      </Field>
      <p className="text-xs text-muted-foreground">{s.noPayment}</p>
      <SubmitRow status={status} t={t} />
    </form>
  );
}
