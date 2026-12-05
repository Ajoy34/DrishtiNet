"use client";

import { useId, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { EnquiryTopic } from "@/lib/data/client";
import { checkEmail, checkMessage, checkName, checkPhone, checkRequired } from "@/lib/validation";
import { Field, fieldAria, focusFirstError, SentMessage, SubmitRow, useSubmission, type Errors, type FormStrings } from "./field";

type Key = "name" | "phone" | "email" | "org" | "area" | "message";

/**
 * Contact, device-pilot and host-a-camp requests (collection `enquiries`).
 * `fields` chooses the optional extras shown for each topic.
 */
export function EnquiryForm({
  topic,
  t,
  sentText,
  fields = [],
  messageLabel,
}: {
  topic: EnquiryTopic;
  t: FormStrings;
  sentText: string;
  fields?: ("email" | "org" | "area")[];
  messageLabel?: string;
}) {
  const uid = useId();
  const [values, setValues] = useState<Record<Key, string>>({ name: "", phone: "", email: "", org: "", area: "", message: "" });
  const [errors, setErrors] = useState<Errors<Key>>({});
  const { status, run, reset } = useSubmission();
  const set = (k: Key) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const id = (k: Key) => `${uid}-${k}`;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const phone = checkPhone(values.phone);
    const next: Errors<Key> = {
      name: checkName(values.name) ?? undefined,
      phone: phone.error ?? undefined,
      email: values.email.trim() ? (checkEmail(values.email) ?? undefined) : undefined,
      area: topic === "camp_host" ? (checkRequired(values.area) ?? undefined) : undefined,
      message: checkMessage(values.message) ?? undefined,
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return focusFirstError(e.currentTarget as HTMLFormElement);
    await run(async () => {
      const { submitEnquiry } = await import("@/lib/data/client");
      await submitEnquiry({
        topic,
        name: values.name.trim(),
        phone: phone.e164!,
        message: values.message.trim(),
        email: values.email.trim() || undefined,
        org: values.org.trim() || undefined,
        area: values.area.trim() || undefined,
      });
    });
  }

  if (status === "sent") {
    return (
      <SentMessage
        title={t.sentTitle}
        body={sentText}
        again={t.sendAnother}
        onAgain={() => {
          setValues({ name: "", phone: "", email: "", org: "", area: "", message: "" });
          reset();
        }}
      />
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={id("name")} label={t.name} error={errors.name} t={t}>
          <Input {...fieldAria(id("name"), errors.name)} autoComplete="name" value={values.name} onChange={set("name")} maxLength={80} />
        </Field>
        <Field id={id("phone")} label={t.phone} hint={t.phoneHint} error={errors.phone} t={t}>
          <Input
            {...fieldAria(id("phone"), errors.phone, t.phoneHint)}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={set("phone")}
            placeholder="01XXXXXXXXX"
          />
        </Field>
        {fields.includes("org") ? (
          <Field id={id("org")} label={t.org} optionalLabel={t.optional} t={t}>
            <Input {...fieldAria(id("org"))} autoComplete="organization" value={values.org} onChange={set("org")} maxLength={120} />
          </Field>
        ) : null}
        {fields.includes("email") ? (
          <Field id={id("email")} label={t.email} optionalLabel={t.optional} error={errors.email} t={t}>
            <Input {...fieldAria(id("email"), errors.email)} type="email" autoComplete="email" value={values.email} onChange={set("email")} />
          </Field>
        ) : null}
        {fields.includes("area") ? (
          <Field id={id("area")} label={t.area} error={errors.area} t={t}>
            <Input {...fieldAria(id("area"), errors.area)} value={values.area} onChange={set("area")} maxLength={120} />
          </Field>
        ) : null}
      </div>
      <Field id={id("message")} label={messageLabel ?? t.message} error={errors.message} t={t}>
        <Textarea {...fieldAria(id("message"), errors.message)} value={values.message} onChange={set("message")} maxLength={2000} />
      </Field>
      <p className="text-xs text-muted-foreground">{t.privacyNote}</p>
      <SubmitRow status={status} t={t} />
    </form>
  );
}
