"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { href, type Locale } from "@/i18n/config";
import { AUTH_CHANGE_EVENT, clearSignedIn, hasSignedInHint } from "@/lib/auth/client-session";
import { formatBdMobile } from "@/lib/phone";
import { SignOutButton } from "./sign-out-button";

type Labels = { signIn: string; signOut: string };

/** Sign-in link, or the signed-in user's name with a sign-out button. */
export function AccountMenu({ locale, labels }: { locale: Locale; labels: Labels }) {
  const [userLabel, setUserLabel] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    async function watch() {
      unsubscribe?.();
      unsubscribe = undefined;
      if (!hasSignedInHint()) {
        setUserLabel(null);
        return;
      }
      const [{ onAuthStateChanged }, { getClientAuth }] = await Promise.all([
        import("firebase/auth"),
        import("@/lib/firebase/client"),
      ]);
      if (cancelled) return;
      unsubscribe = onAuthStateChanged(getClientAuth(), (user) => {
        if (!user) {
          setUserLabel(null);
          if (hasSignedInHint()) clearSignedIn();
          return;
        }
        setUserLabel(
          user.displayName ?? (user.phoneNumber ? formatBdMobile(user.phoneNumber) : null) ?? user.email ?? user.uid,
        );
      });
    }

    void watch();
    const onChange = () => void watch();
    window.addEventListener(AUTH_CHANGE_EVENT, onChange);
    return () => {
      cancelled = true;
      unsubscribe?.();
      window.removeEventListener(AUTH_CHANGE_EVENT, onChange);
    };
  }, []);

  if (!userLabel) {
    return (
      <Link href={href(locale, "/sign-in")} className={buttonVariants({ variant: "outline", size: "sm" })}>
        {labels.signIn}
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span className="max-w-32 truncate text-sm text-muted-foreground" title={userLabel}>
        {userLabel}
      </span>
      <SignOutButton label={labels.signOut} redirectTo={href(locale)} />
    </div>
  );
}
