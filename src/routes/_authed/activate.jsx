import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, KeyRound, Loader2 } from "lucide-react";
import BackgroundVideo from "@/components/creator/BackgroundVideo";
import { useCreatorSession } from "@/lib/creatorSession";
import { creatorAuth, friendlyMessage } from "@/lib/creatorApi";

export const Route = createFileRoute("/_authed/activate")({
  component: ActivatePage,
});

function ActivatePage() {
  const { session, refresh } = useCreatorSession();
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    if (token.trim().length < 12) {
      setError("Paste the full creator access token from your D'Ah Glow manager.");
      return;
    }
    setBusy(true);
    setError("");
    const result = await creatorAuth.activate(token.trim());
    if (!result.ok) {
      setError(friendlyMessage(result.data));
      setBusy(false);
      return;
    }
    await refresh();
    navigate({ to: "/" });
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
          <div className="glass rounded-[32px] px-6 py-9 sm:px-9 sm:py-10">
            <div className="flex flex-col items-center gap-2">
              <span className="font-display text-[22px] tracking-[0.3em] text-white/95">D&apos;AH GLOW</span>
              <span className="text-[9px] uppercase tracking-[0.45em] text-white/45">Creator</span>
            </div>

            <h1 className="mt-8 font-display text-[30px] leading-tight">Activate your creator access</h1>
            <p className="mt-2 text-[13px] leading-relaxed text-white/55">
              {session?.email} is verified. Paste the ambassador access token your D&apos;Ah Glow manager
              generated in Admin → Ambassadors → Generate API token. It is stored on our server, never in
              this browser.
            </p>

            <form onSubmit={submit} className="mt-7">
              <label htmlFor="creator-token" className="label-xs block">
                Ambassador access token
              </label>
              <div className="relative mt-2">
                <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  id="creator-token"
                  value={token}
                  onChange={(event) => {
                    setToken(event.target.value);
                    setError("");
                  }}
                  placeholder="amb_..."
                  autoComplete="off"
                  spellCheck={false}
                  className="glass-field h-[52px] w-full rounded-2xl pl-11 pr-4 font-mono text-[13px]"
                />
              </div>

              {error ? (
                <p className="mt-4 text-[12.5px] leading-relaxed text-red-300/90">{error}</p>
              ) : null}

              <button
                type="submit"
                disabled={busy}
                className="solid-btn mt-6 flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl text-[14px] font-semibold"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin-slow" />
                    Verifying with D&apos;Ah Glow
                  </>
                ) : (
                  <>
                    Activate access
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between text-[12px] text-white/40">
              <span>Don&apos;t have a token? Contact your ambassador manager.</span>
              <button type="button" onClick={signOut} className="text-white/60 hover:text-white">
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}