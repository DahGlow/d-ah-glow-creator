import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import BackgroundVideo from "@/components/creator/BackgroundVideo";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function CreatorLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const clean = email.trim().toLowerCase();
    if (!EMAIL_RE.test(clean)) {
      setError("Enter the email on your D'Ah Glow account.");
      return;
    }
    if (!password) {
      setError("Enter the password your ambassador manager gave you.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/creator/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: clean, password, remember }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || "We could not sign you in. Please try again.");
        setSubmitting(false);
        return;
      }

      // Make sure the browser kept the session cookie before leaving this page,
      // so a blocked cookie is reported instead of bouncing back to sign in.
      const check = await fetch("/api/creator/session", { credentials: "same-origin" });
      const sessionData = await check.json().catch(() => ({}));
      if (!sessionData.authenticated) {
        setError(
          "Your browser blocked the sign-in session. Allow cookies for this site, then try again."
        );
        setSubmitting(false);
        return;
      }

      navigate({ to: data.status === "active" ? "/" : "/access" });
    } catch {
      setError("Something went wrong. Check your connection and try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden text-white">
      <BackgroundVideo />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-10 safe-top safe-bottom">
        <div className="w-full max-w-[430px] animate-rise">
          <div className="glass rounded-[32px] px-6 py-9 sm:px-9 sm:py-11">
            <div className="flex flex-col items-center gap-2.5">
              <span className="font-display text-[27px] leading-none tracking-[0.3em] text-white/95">
                D&apos;AH GLOW
              </span>
              <div className="flex items-center gap-2.5">
                <span className="h-px w-7 bg-white/25" />
                <span className="text-[10px] uppercase tracking-[0.45em] text-white/55">Creator</span>
                <span className="h-px w-7 bg-white/25" />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-9">
              <h1 className="font-display text-[34px] leading-[1.1] text-white">Welcome back</h1>
              <p className="mt-2 text-[13px] leading-relaxed text-white/55">
                Sign in with the email and password your ambassador manager gave you.
              </p>

              <label htmlFor="creator-email" className="label-xs mt-7 block">
                Email address
              </label>
              <div className="relative mt-2">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  id="creator-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  placeholder="you@email.com"
                  className="glass-field h-[52px] w-full rounded-2xl pl-11 pr-4 text-[15px]"
                />
              </div>

              <label htmlFor="creator-password" className="label-xs mt-5 block">
                Password
              </label>
              <div className="relative mt-2">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  id="creator-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                  placeholder="Your password"
                  className="glass-field h-[52px] w-full rounded-2xl pl-11 pr-12 text-[15px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-xl text-white/45 transition hover:text-white/80"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-[12.5px] text-white/60">
                <span
                  className={`flex h-[18px] w-[18px] items-center justify-center rounded-[6px] border transition ${
                    remember ? "border-transparent bg-white text-black" : "border-white/30 bg-white/5"
                  }`}
                >
                  {remember && (
                    <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden="true">
                      <path
                        d="M2.5 6.2 4.7 8.4 9.5 3.6"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                Keep me signed in on this device
              </label>

              {error && <p className="mt-4 text-[12.5px] leading-relaxed text-red-300/90">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="solid-btn mt-6 flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl text-[14px] font-semibold tracking-wide"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin-slow" />
                    Signing you in
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <div className="mt-7 flex items-center gap-3">
                <span className="h-px flex-1 bg-white/12" />
                <span className="text-[11px] uppercase tracking-[0.24em] text-white/35">or</span>
                <span className="h-px flex-1 bg-white/12" />
              </div>

              <button
                type="button"
                disabled
                aria-disabled="true"
                className="glass-btn mt-5 flex h-[50px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl text-[13px] font-medium text-white/55"
              >
                <Lock className="h-3.5 w-3.5" />
                Phone login — coming soon
              </button>

              <div className="mt-7 flex items-center justify-center gap-1.5 text-[11px] text-white/35">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Ambassador access only. No sign-up needed.</span>
              </div>
            </form>
          </div>

          <p className="mt-6 px-4 text-center text-[11px] leading-relaxed text-white/35">
            Forgot your password? Your ambassador manager can reset it for you. By continuing you agree
            to the D&apos;Ah Glow{" "}
            <span className="underline decoration-white/25 underline-offset-2">Privacy Policy</span> and{" "}
            <span className="underline decoration-white/25 underline-offset-2">Terms</span>.
          </p>
        </div>
      </div>
    </div>
  );
}