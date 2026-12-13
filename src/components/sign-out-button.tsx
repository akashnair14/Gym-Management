"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), 3000);
    return () => clearTimeout(timer);
  }, [confirming]);

  async function handleSignOut() {
    if (signingOut) return;
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setSigningOut(true);
    try {
      await authClient.signOut();
    } finally {
      router.replace("/sign-in");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={signingOut}
      aria-label={confirming ? "Confirm sign out" : "Sign out"}
      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
        confirming
          ? "border-red-500/50 bg-red-500/15 text-red-200 hover:bg-red-500/25"
          : "border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:text-white"
      } disabled:opacity-60`}
    >
      {signingOut ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <LogOut className="h-3.5 w-3.5" />
      )}
      <span>
        {signingOut ? "Signing out..." : confirming ? "Confirm?" : "Sign out"}
      </span>
    </button>
  );
}
