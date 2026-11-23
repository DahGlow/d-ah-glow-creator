import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, RefreshCw, ShieldAlert } from "lucide-react";
import { useState } from "react";
import BackgroundVideo from "@/components/creator/BackgroundVideo";
import { useCreatorSession } from "@/lib/creatorSession";
import { creatorAuth } from "@/lib/creatorApi";

export const Route = createFileRoute("/_authed/access")({
  component: AccessPage,
});

function AccessPage() {
  const { session, refresh } = useCreatorSession();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const retry = async () => {
    setBusy(true);
    const next = await refresh();
    setBusy(false);
    if (next?.session?.status === "active") navigate({ to: "/" });
    if (next?.session?.status === "needs_activation") navigate({ to: "/activate" });
  };

  const signOut = async () => {
    await creatorAuth.logout();
    await refresh();
    navigate({ to: "/login" });
  };

  return (
    <div className="relative min-h-screen w-full text-white">
      <BackgroundVideo />
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10 safe-top safe-bottom">
        <div className="w-full max-w-[460px] animate-rise">
          <div className="glass rounded-[32px] px-6 py-10 text-center sm:px-9">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-400/10 text-red-300/90 ring-1 ring-red-300/20">
              <ShieldAlert className="h-6 w-6" />
            </span>

            <h1 className="mt-6 font-display text-[28px] leading-tight">Access restricted</h1>
            <p className="mt-2 text-[13px] leading-relaxed text-white/55">
              {session?.message ||
                "Your D'Ah Glow Ambassador account is not active. Contact your ambassador manager."}
            </p>
            <p className="mt-3 text-[11.5px] text-white/35">
              Signed in as {session?.email}. Your customer account is not affected.
            </p>

            <div className="mt-7 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={retry}
                disabled={busy}
                className="solid-btn flex h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-[13.5px] font-semibold"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin-slow" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Check again
              </button>
              <button
                type="button"
                onClick={signOut}
                className="glass-btn flex h-[48px] w-full items-center justify-center rounded-2xl text-[13px]"
              >
                Sign in with another email
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}