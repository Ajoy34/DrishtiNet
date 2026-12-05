"use client";

import { useId, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { services, type ServiceKey } from "@/config/catalog";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { divisions, findDistrict, placeName } from "@/lib/locations";
import { checkEmail, checkName, checkPhone, checkRequired } from "@/lib/validation";
import { Field, fieldAria, focusFirstError, SentMessage, SubmitRow, useSubmission, type Errors, type FormStrings } from "./field";

type Key =
  | "shopName"
  | "ownerName"
  | "phone"
  | "email"
  | "tradeLicenceNo"
  | "address"
  | "division"
  | "district"
  | "upazila"
  | "doctorArrangement"
  | "services";

/** "List your shop" application (collection `shopApplications`, reviewed by admin). */
export function ShopApplicationForm({ locale, t, a }: { locale: Locale; t: FormStrings; a: Dictionary["apply"] }) {
  const uid = useId();
  const [values, setValues] = useState<Record<Exclude<Key, "services">, string>>({
    shopName: "",
    ownerName: "",
    phone: "",
    email: "",
    tradeLicenceNo: "",
    address: "",
    division: "",
    district: "",
    upazila: "",
    doctorArrangement: "",
  });
  const [chosen, setChosen] = useState<ServiceKey[]>([]);
  const [errors, setErrors] = useState<Errors<Key>>({});
  const { status, run } = useSubmission();
  const set = (k: Exclude<Key, "services">) => (e: { target: { value: string } }) =>
    setValues((v) => {
      const next = { ...v, [k]: e.target.value };
      if (k === "division") Object.assign(next, { district: "", upazila: "" });
      if (k === "district") next.upazila = "";
      return next;
    });
  const id = (k: Key) => `${uid}-${k}`;
  const division = divisions.find((d) => d.key === values.division);
  const upazilas = findDistrict(values.district)?.district.upazilas ?? [];

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const phone = checkPhone(values.phone);
    const next: Errors<Key> = {
      shopName: checkRequired(values.shopName) ?? undefined,
      ownerName: checkName(values.ownerName) ?? undefined,
      phone: phone.error ?? undefined,
      email: values.email.trim() ? (checkEmail(values.email) ?? undefined) : undefined,
      address: checkRequired(values.address, 5) ?? undefined,
      division: values.division ? undefined : "required",
      district: values.district ? undefined : "required",
      services: chosen.length ? undefined : "chooseOne",
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return focusFirstError(e.currentTarget as HTMLFormElement);
    await run(async () => {
      const [{ submitShopApplication }, { hasSignedInHint }] = await Promise.all([
        import("@/lib/data/client"),
        import("@/lib/auth/client-session"),
      ]);
      let applicantUid: string | undefined;
      if (hasSignedInHint()) {
        const { getClientAuth } = await import("@/lib/firebase/client");
        applicantUid = getClientAuth().currentUser?.uid;
      }
      await submitShopApplication({
        shopName: values.shopName.trim(),
        ownerName: values.ownerName.trim(),
        phone: phone.e164!,
        address: values.address.trim(),
        division: values.division,
        district: values.district,
        services: chosen,
        upazila: values.upazila || undefined,
        tradeLicenceNo: values.tradeLicenceNo.trim() || undefined,
        email: values.email.trim() || undefined,
        doctorArrangement: values.doctorArrangement.trim() || undefined,
        applicantUid,
      });
    });
  }

  if (status === "sent") return <SentMessage title={t.sentTitle} body={a.sent} />;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={id("shopName")} label={a.shopName} error={errors.shopName} t={t}>
          <Input {...fieldAria(id("shopName"), errors.shopName)} value={values.shopName} onChange={set("shopName")} maxLength={120} />
        </Field>
        <Field id={id("ownerName")} label={a.ownerName} error={errors.ownerName} t={t}>
          <Input {...fieldAria(id("ownerName"), errors.ownerName)} autoComplete="name" value={values.ownerName} onChange={set("ownerName")} maxLength={80} />
        </Field>
        <Field id={id("phone")} label={t.phone} hint={t.phoneHint} error={errors.phone} t={t}>
          <Input {...fieldAria(id("phone"), errors.phone, t.phoneHint)} type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={set("phone")} placeholder="01XXXXXXXXX" />
        </Field>
        <Field id={id("email")} label={t.email} optionalLabel={t.optional} error={errors.email} t={t}>
          <Input {...fieldAria(id("email"), errors.email)} type="email" autoComplete="email" value={values.email} onChange={set("email")} />
        </Field>
        <Field id={id("tradeLicenceNo")} label={a.tradeLicence} hint={a.tradeLicenceHint} optionalLabel={t.optional} t={t}>
          <Input {...fieldAria(id("tradeLicenceNo"), undefined, a.tradeLicenceHint)} value={values.tradeLicenceNo} onChange={set("tradeLicenceNo")} maxLength={60} />
        </Field>
      </div>

      <Field id={id("address")} label={a.address} error={errors.address} t={t}>
        <Textarea {...fieldAria(id("address"), errors.address)} className="min-h-20" autoComplete="street-address" value={values.address} onChange={set("address")} maxLength={300} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field id={id("division")} label={a.chooseDivision} error={errors.division} t={t}>
          <NativeSelect {...fieldAria(id("division"), errors.division)} value={values.division} onChange={set("division")}>
            <option value="">—</option>
            {divisions.map((d) => (
              <option key={d.key} value={d.key}>
                {placeName(d, locale)}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field id={id("district")} label={a.chooseDistrict} error={errors.district} t={t}>
          <NativeSelect {...fieldAria(id("district"), errors.district)} value={values.district} onChange={set("district")} disabled={!division}>
            <option value="">—</option>
            {division?.districts.map((d) => (
              <option key={d.key} value={d.key}>
                {placeName(d, locale)}
              </option>
            ))}
          </NativeSelect>
        </Field>
        {upazilas.length ? (
          <Field id={id("upazila")} label={t.area} optionalLabel={t.optional} t={t}>
            <NativeSelect {...fieldAria(id("upazila"))} value={values.upazila} onChange={set("upazila")}>
              <option value="">—</option>
              {upazilas.map((u) => (
                <option key={u.key} value={u.key}>
                  {placeName(u, locale)}
                </option>
              ))}
            </NativeSelect>
          </Field>
        ) : null}
      </div>

      <fieldset className="space-y-3" aria-describedby={errors.services ? `${id("services")}-error` : undefined}>
        <legend className="text-sm font-medium">{a.services}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {services.map((s) => (
            <label key={s.key} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 has-checked:border-primary has-checked:bg-secondary">
              <input
                type="checkbox"
                className="size-5 accent-[var(--primary)]"
                checked={chosen.includes(s.key)}
                onChange={(e) => setChosen((c) => (e.target.checked ? [...c, s.key] : c.filter((x) => x !== s.key)))}
              />
              {locale === "bn" ? s.nameBn : s.nameEn}
            </label>
          ))}
        </div>
        {errors.services ? (
          <p id={`${id("services")}-error`} className="text-sm text-destructive">
            {t[errors.services]}
          </p>
        ) : null}
      </fieldset>

      <Field id={id("doctorArrangement")} label={a.doctor} hint={a.doctorHint} optionalLabel={t.optional} t={t}>
        <Textarea {...fieldAria(id("doctorArrangement"), undefined, a.doctorHint)} className="min-h-20" value={values.doctorArrangement} onChange={set("doctorArrangement")} maxLength={500} />
      </Field>

      <p className="text-sm text-muted-foreground">{a.photosNote}</p>
      <SubmitRow status={status} t={t} label={a.submit} />
    </form>
  );
}
