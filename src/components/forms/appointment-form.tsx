"use client";

import { useId, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Dictionary } from "@/i18n/dictionaries";
import { checkName, checkPhone } from "@/lib/validation";
import { Field, fieldAria, focusFirstError, SentMessage, SubmitRow, useSubmission, type Errors, type FormStrings } from "./field";

type Key = "userName" | "phone" | "note";

/** Appointment request for one doctor visit (shops/{shop}/doctorVisits/{visit}/appointments). */
export function AppointmentForm({
  shopId,
  visitId,
  t,
  s,
}: {
  shopId: string;
  visitId: string;
  t: FormStrings;
  s: Dictionary["shop"];
}) {
  const uid = useId();
  const [values, setValues] = useState<Record<Key, string>>({ userName: "", phone: "", note: "" });
  const [errors, setErrors] = useState<Errors<Key>>({});
  const { status, run } = useSubmission();
  const set = (k: Key) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const id = (k: Key) => `${uid}-${k}`;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const phone = checkPhone(values.phone);
    const next: Errors<Key> = { userName: checkName(values.userName) ?? undefined, phone: phone.error ?? undefined };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return focusFirstError(e.currentTarget as HTMLFormElement);
    await run(async () => {
      const [{ submitAppointment }, { hasSignedInHint }] = await Promise.all([
        import("@/lib/data/client"),
        import("@/lib/auth/client-session"),
      ]);
      // Link the request to the account only when someone is signed in on this device.
      let userUid: string | undefined;
      if (hasSignedInHint()) {
        const { getClientAuth } = await import("@/lib/firebase/client");
        userUid = getClientAuth().currentUser?.uid;
      }
      await submitAppointment(shopId, visitId, {
        userName: values.userName.trim(),
        phone: phone.e164!,
        note: values.note.trim() || undefined,
        userUid,
      });
    });
  }

  if (status === "sent") return <SentMessage title={t.sentTitle} body={s.appointmentSent} />;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field id={id("userName")} label={t.name} error={errors.userName} t={t}>
        <Input {...fieldAria(id("userName"), errors.userName)} autoComplete="name" value={values.userName} onChange={set("userName")} maxLength={80} />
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
      <Field id={id("note")} label={s.appointmentNote} hint={s.appointmentNoteHint} optionalLabel={t.optional} t={t}>
        <Textarea {...fieldAria(id("note"), undefined, s.appointmentNoteHint)} className="min-h-20" value={values.note} onChange={set("note")} maxLength={500} />
      </Field>
      <SubmitRow status={status} t={t} label={s.requestAppointment} />
    </form>
  );
}
