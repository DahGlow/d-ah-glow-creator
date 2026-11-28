import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import BackgroundVideo from "@/components/creator/BackgroundVideo";
import CodeInput from "@/components/creator/CodeInput";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function CreatorLogin() {
  const navigate = useNavigate();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [remember, setRemember] = useState(true);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setInterval(() => setResendIn((value) => (value <= 1 ? 0 : value - 1)), 1000);
    return () => clearInterval(timer);
  }, [resendIn]);

  const requestCode = useCallback(
    async (targetEmail) => {
      setSending(true);
      setError("");
      setNotice("");
      try {
        const response = await fetch("/api/creator/auth/request-code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: targetEmail }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          setError(data.message || "We could not send your code. Please try again.");
          return false;
        }
        if (data.delivery === "failed") {
          setError(
            "We could not deliver the email right now. Please try again in a moment or contact support."
          );
          return false;
        }
        setStep("code");
        setResendIn(45);
        setNotice(`We sent a six-digit code to ${targetEmail}.`);
        return true;
      } catch {
        setError("Something went wrong. Check your connection and try again.");
        return false;
      } finally {
        setSending(false);
      }
    },
    []
  );

  const handleEmailSubmit = async (event) => {
    event.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!EMAIL_RE.test(clean)) {
      setError("Enter the email address on your D'Ah Glow account.");
      return;
    }
    setEmail(clean);
    await requestCode(clean);
  };

  const verify = useCallback(
    async (submittedCode) => {
      const value = (submittedCode || code || "").trim();
      if (value.length !== 6) {
        setError("Enter all six digits of your code.");
        return;
      }
      setVerifying(true);
      setError("");
      try {
        const response = await fetch("/api/creator/auth/verify-code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, code: value, remember }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          setError(data.message || "That code did not work. Please try again.");
          setVerifying(false);
          return;
        }
        if (data.status === "active") {
          navigate({ to: "/" });
          return;
        }
        if (data.status === "needs_activation") {
          navigate({ to: "/activate" });
          return;
        }
        navigate({ to: "/access" });
      } catch {
        setError("Something went wrong verifying your code. Please try again.");
        setVerifying(false);
      }
    },
    [code, email, remember, navigate]
  );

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

            {step === "email" ? (
              <form onSubmit={handleEmailSubmit} className="mt-9">
                <h1 className="font-display text-[34px] leading-[1.1] text-white">Welcome back</h1>
                <p className="mt-2 text-[13px] leading-relaxed text-white/55">
                  Enter the email on your D&apos;Ah Glow account. We&apos;ll send you a six-digit code to
                  verify it&apos;s you.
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
                  disabled={sending}
                  className="solid-btn mt-6 flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl text-[14px] font-semibold tracking-wide"
                >
                  {sending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin-slow" />
                      Sending your code
                    </>
                  ) : (
                    <>
                      Continue with email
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
                  <span>Ambassador access only. No password needed.</span>
                </div>
              </form>
            ) : (
              <div className="mt-9">
                <h1 className="font-display text-[34px] leading-[1.1] text-white">Check your inbox</h1>
                <p className="mt-2 text-[13px] leading-relaxed text-white/55">
                  Enter the six-digit code we sent to{" "}
                  <span className="text-white/85">{email}</span>. It expires in 10 minutes.
                </p>

                <div className="mt-7">
                  <CodeInput
                    onChange={setCode}
                    onComplete={verify}
                    disabled={verifying}
                    invalid={Boolean(error)}
                  />
                </div>

                {error && <p className="mt-4 text-[12.5px] leading-relaxed text-red-300/90">{error}</p>}
                {!error && notice && (
                  <p className="mt-4 text-[12.5px] leading-relaxed text-white/45">{notice}</p>
                )}

                <button
                  type="button"
                  onClick={() => verify(code)}
                  disabled={verifying || code.length !== 6}
                  className="solid-btn mt-6 flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl text-[14px] font-semibold tracking-wide"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin-slow" />
                      Verifying
                    </>
                  ) : (
                    "Verify and continue"
                  )}
                </button>

                <div className="mt-5 flex items-center justify-between text-[12px]">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("email");
                      setCode("");
                      setError("");
                      setNotice("");
                    }}
                    className="text-white/45 transition hover:text-white/80"
                  >
                    Use a different email
                  </button>
                  <button
                    type="button"
                    disabled={resendIn > 0 || sending}
                    onClick={() => requestCode(email)}
                    className="text-white/70 transition hover:text-white disabled:text-white/30"
                  >
                    {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="mt-6 px-4 text-center text-[11px] leading-relaxed text-white/35">
            By continuing you agree to the D&apos;Ah Glow{" "}
            <span className="underline decoration-white/25 underline-offset-2">Privacy Policy</span> and{" "}
            <span className="underline decoration-white/25 underline-offset-2">Terms</span>. Need help?{" "}
            <span className="text-white/55">Contact your D&apos;Ah Glow ambassador manager.</span>
          </p>
        </div>
      </div>
    </div>
  );
}please ai dmin → Ambassadors → Add ambassador now asks for the creator's email and a password (plus name, username, commission). No email is sent and no code is issued: the admin hands those two values to the creator. It also works for a creator who has no store account yet, and links the store account when that email already has one.
Ambassador sign-in by password: POST /api/ambassador with {"action":"login","email":…,"password":…} returns the amb_… Bearer token and the profile, so the Creator app logs in with email + password instead of a code. Also added set_password (change it from inside the app) and logout (revokes the token).
Ambassador profile page in the admin now has a password box with "Save password" to reset it at any time, next to the API token generator.
Passwords are salted PBKDF2-SHA256 hashes stored on the ambassador profile; the plain password is never stored, and sign-in attempts are rate-limited per IP and per email.
Tested live: password login returned a token and profile, a wrong password returned 401 INVALID_CREDENTIALS, and the temporary test ambassador was deleted afterwards. Production build passes. This only covers ambassador accounts: regular storefront accounts still use Base44's own email verification, which is what fails when the sending domain isn't verified in Resend.
### Password sign-in (no email, no code)

An administrator creates the ambassador account in **Admin → Ambassadors → Add ambassador**, typing the
creator's email and a password. Nothing is emailed: the admin gives those two values to the creator.

The Creator app signs in with:

```bash
curl -X POST "https://glow-functional-style-hub.base44.app/api/ambassador" \
  -H "Content-Type: application/json" \
  -d '{"action":"login","email":"creator@example.com","password":"their-password"}'
```

```json
{
  "success": true,
  "token": "amb_…",
  "token_type": "Bearer",
  "issued_at": "2026-11-27T23:00:00.000Z",
  "profile": { "username": "thatgirldawi", "display_name": "Dawi", "email": "creator@example.com", "status": "active", "commission_rate": 10 }
}
```

Store `token` securely and send it as `Authorization: Bearer amb_…` on every other action. Signing in again
issues a fresh token and invalidates the previous one. Errors: `422 VALIDATION_ERROR` (missing field),
`401 INVALID_CREDENTIALS` (wrong email or password), `403 AMBASSADOR_NOT_ACTIVE`, `429 RATE_LIMITED`.
Passwords are stored only as a salted PBKDF2 hash. `set_password` changes it from inside the app
(`current_password` required once a password exists); `logout` revokes the token.
