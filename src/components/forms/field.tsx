"use client";

import { useState, type ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { Dictionary } from "@/i18n/dictionaries";
import type { FormErrorKey } from "@/lib/validation";

export type FormStrings = Dictionary["forms"];
export type Errors<K extends string> = Partial<Record<K, FormErrorKey>>;

/** aria props that connect an input to its hint and error text. */
export function fieldAria(id: string, error?: FormErrorKey, hint?: string) {
  const ids = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ");
  return { id, "aria-invalid": error ? true : undefined, "aria-describedby": ids || undefined };
}

export function Field({
  id,
  label,
  hint,
  error,
  optionalLabel,
  t,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: FormErrorKey;
  /** Shown as "(optional)" after the label. */
  optionalLabel?: string;
  t: FormStrings;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {optionalLabel ? <span className="font-normal text-muted-foreground"> ({optionalLabel})</span> : null}
      </Label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {t[error]}
        </p>
      ) : null}
    </div>
  );
}

type Status = "idle" | "sending" | "sent" | "error";

/** After a failed submit, move focus (and the screen) to the first field with an error. */
export function focusFirstError(form: HTMLFormElement) {
  setTimeout(() => {
    const el = form.querySelector<HTMLElement>('[aria-invalid="true"], fieldset[aria-describedby]');
    (el?.matches("fieldset") ? el.querySelector<HTMLElement>("input") : el)?.focus();
  }, 0);
}

/** Submission state for a form: idle → sending → sent | error. */
export function useSubmission() {
  const [status, setStatus] = useState<Status>("idle");
  async function run(task: () => Promise<void>) {
    setStatus("sending");
    try {
      await task();
      setStatus("sent");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }
  return { status, run, reset: () => setStatus("idle") };
}

export function SentMessage({ title, body, again, onAgain }: { title: string; body: string; again?: string; onAgain?: () => void }) {
  return (
    <div role="status" className="space-y-3 rounded-xl border border-success/30 bg-success/10 p-5">
      <p className="flex items-center gap-2 font-semibold text-success">
        <CheckCircle2 aria-hidden="true" className="size-5" />
        {title}
      </p>
      <p>{body}</p>
      {again && onAgain ? (
        <Button variant="outline" size="sm" onClick={onAgain}>
          {again}
        </Button>
      ) : null}
    </div>
  );
}

export function SubmitRow({ status, t, label }: { status: Status; t: FormStrings; label?: string }) {
  return (
    <div className="space-y-3">
      {status === "error" ? (
        <p role="alert" className="text-sm text-destructive">
          {t.failed}
        </p>
      ) : null}
      <Button type="submit" disabled={status === "sending"} className="w-full sm:w-auto">
        {status === "sending" ? t.sending : (label ?? t.send)}
      </Button>
    </div>
  );
}
