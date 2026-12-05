"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { clearSignedIn } from "@/lib/auth/client-session";

export function SignOutButton({ label, redirectTo }: { label: string; redirectTo: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOutHere() {
    setBusy(true);
    try {
      // Load the Firebase SDK only when it is actually needed.
      const [{ signOut }, { getClientAuth }] = await Promise.all([
        import("firebase/auth"),
        import("@/lib/firebase/client"),
      ]);
      await signOut(getClientAuth());
    } finally {
      clearSignedIn();
      router.replace(redirectTo);
    }
  }

  return (
    <Button variant="ghost" size="sm" onClick={signOutHere} disabled={busy}>
      {label}
    </Button>
  );
}
