"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  GoogleAuthProvider,
  getRedirectResult,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signInWithRedirect,
  type ConfirmationResult,
  type User,
} from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { markSignedIn } from "@/lib/auth/client-session";
import { ensureUserProfile } from "@/lib/auth/user-profile";
import { getClientAuth } from "@/lib/firebase/client";
import { formatBdMobile, normaliseBdMobile, toAsciiDigits } from "@/lib/phone";
import { fill } from "@/lib/utils";

type Strings = Dictionary["auth"];

function errorMessage(err: unknown, t: Strings): string | null {
  const code = typeof err === "object" && err && "code" in err ? String(err.code) : "";
  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return null; // the user closed the window: not an error
    case "auth/invalid-phone-number":
      return t.invalidPhone;
    case "auth/invalid-verification-code":
    case "auth/code-expired":
      return t.invalidCode;
    case "auth/too-many-requests":
    case "auth/quota-exceeded":
      return t.tooManyRequests;
    case "auth/operation-not-allowed":
    case "auth/billing-not-enabled":
      return t.phoneUnavailable;
    default:
      // Show the code so a failed sign-in can be diagnosed from a screenshot.
      return `${t.genericError} (${code || (err instanceof Error ? err.message : "unknown")})`;
  }
}

/** Where to go after sign-in: ?next=/bn/... if it is a safe in-site path, else the home page. */
function nextPath(locale: Locale): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith(`/${locale}/`) && !next.startsWith("//") ? next : href(locale);
}

export function SignInForm({ locale, t }: { locale: Locale; t: Strings }) {
  const router = useRouter();
  const phoneId = useId();
  const codeId = useId();
  const recaptchaRef = useRef<HTMLDivElement>(null);
  const verifierRef = useRef<RecaptchaVerifier | null>(null);

  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [sentTo, setSentTo] = useState("");
  const [busy, setBusy] = useState<"send" | "verify" | "google" | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** Make sure the profile exists, tell the header, then leave the page. */
  async function finish(user: User) {
    await ensureUserProfile(user);
    markSignedIn();
    router.replace(nextPath(locale));
  }

  async function sendCode(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const e164 = normaliseBdMobile(phone);
    if (!e164) {
      setError(t.invalidPhone);
      return;
    }
    setBusy("send");
    try {
      const auth = getClientAuth();
      auth.languageCode = locale; // SMS in the visitor's language
      if (!verifierRef.current && recaptchaRef.current) {
        verifierRef.current = new RecaptchaVerifier(auth, recaptchaRef.current, { size: "invisible" });
      }
      const result = await signInWithPhoneNumber(auth, e164, verifierRef.current!);
      setConfirmation(result);
      setSentTo(formatBdMobile(e164));
    } catch (err) {
      setError(errorMessage(err, t));
      verifierRef.current?.clear();
      verifierRef.current = null;
    } finally {
      setBusy(null);
    }
  }

  async function verifyCode(e: FormEvent) {
    e.preventDefault();
    if (!confirmation) return;
    setError(null);
    setBusy("verify");
    try {
      const credential = await confirmation.confirm(toAsciiDigits(code).replace(/\D/g, ""));
      await finish(credential.user);
    } catch (err) {
      setError(errorMessage(err, t));
      setBusy(null);
    }
  }

  // Coming back from the redirect fallback below.
  useEffect(() => {
    getRedirectResult(getClientAuth())
      .then((result) => (result ? finish(result.user) : undefined))
      .catch((err) => setError(errorMessage(err, t)));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  async function signInWithGoogle() {
    setError(null);
    setBusy("google");
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      const credential = await signInWithPopup(getClientAuth(), provider);
      await finish(credential.user);
    } catch (err) {
      const code = typeof err === "object" && err && "code" in err ? String(err.code) : "";
      if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
        // Pop-ups blocked (common on phones): use a full-page redirect instead.
        await signInWithRedirect(getClientAuth(), provider).catch((e) => setError(errorMessage(e, t)));
        return;
      }
      console.error(err);
      setError(errorMessage(err, t));
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      {confirmation ? (
        <form onSubmit={verifyCode} className="space-y-3">
          <p className="text-sm text-muted-foreground">{fill(t.codeSent, { phone: sentTo })}</p>
          <Label htmlFor={codeId}>{t.codeLabel}</Label>
          <Input
            id={codeId}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            autoFocus
          />
          <Button type="submit" className="w-full" disabled={busy !== null}>
            {busy === "verify" ? t.verifying : t.verify}
          </Button>
          <Button
            type="button"
            variant="link"
            className="w-full"
            onClick={() => {
              setConfirmation(null);
              setCode("");
              setError(null);
            }}
          >
            {t.changeNumber}
          </Button>
        </form>
      ) : (
        <form onSubmit={sendCode} className="space-y-3">
          <Label htmlFor={phoneId}>{t.phoneLabel}</Label>
          <Input
            id={phoneId}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="01XXXXXXXXX"
            aria-describedby={`${phoneId}-hint`}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <p id={`${phoneId}-hint`} className="text-xs text-muted-foreground">
            {t.phoneHint}
          </p>
          <Button type="submit" className="w-full" disabled={busy !== null}>
            {busy === "send" ? t.sending : t.sendCode}
          </Button>
        </form>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 text-xs text-muted-foreground uppercase">
        <span className="h-px flex-1 bg-border" />
        {t.or}
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={signInWithGoogle}
        disabled={busy !== null}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
          <path
            fill="#4285F4"
            d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8Z"
          />
          <path
            fill="#34A853"
            d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23Z"
          />
          <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10l3.7-2.9Z" />
          <path
            fill="#EA4335"
            d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4Z"
          />
        </svg>
        {busy === "google" ? t.verifying : t.google}
      </Button>

      {/* Invisible reCAPTCHA required by Firebase phone sign-in. */}
      <div ref={recaptchaRef} />
    </div>
  );
}
