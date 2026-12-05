"use client";

import { useEffect, useState } from "react";
import { isRole, type Role } from "./roles";

export type AuthUser = { uid: string; label: string; email: string | null; phone: string | null };
export type AuthState =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "signedIn"; user: AuthUser; role: Role };

/**
 * The signed-in user and their role, for dashboards. Role = the `role` custom claim if set,
 * else users/{uid}.role (the same order firestore.rules uses). Loads the Auth SDK on demand.
 */
export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ status: "loading" });

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let active = true;
    (async () => {
      const [{ onAuthStateChanged }, { getClientAuth, getClientDb }, { doc, getDoc }, { ensureUserProfile }, { markSignedIn }, { formatBdMobile }] =
        await Promise.all([
          import("firebase/auth"),
          import("@/lib/firebase/client"),
          import("firebase/firestore"),
          import("./user-profile"),
          import("./client-session"),
          import("@/lib/phone"),
        ]);
      if (!active) return;
      unsubscribe = onAuthStateChanged(getClientAuth(), async (user) => {
        if (!user) return active && setState({ status: "signedOut" });
        markSignedIn();
        let role: Role = "user";
        try {
          const claim = (await user.getIdTokenResult()).claims.role;
          if (isRole(claim)) role = claim;
          else {
            await ensureUserProfile(user);
            const snap = await getDoc(doc(getClientDb(), "users", user.uid));
            const docRole = snap.data()?.role;
            if (isRole(docRole)) role = docRole;
          }
        } catch (err) {
          console.error(err);
        }
        if (!active) return;
        setState({
          status: "signedIn",
          role,
          user: {
            uid: user.uid,
            email: user.email,
            phone: user.phoneNumber,
            label: user.displayName ?? (user.phoneNumber ? formatBdMobile(user.phoneNumber) : null) ?? user.email ?? user.uid,
          },
        });
      });
    })();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return state;
}
