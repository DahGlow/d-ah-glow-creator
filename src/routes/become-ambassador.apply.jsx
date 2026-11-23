import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Loader2 } from "lucide-react";
import CreatorNav from "@/components/become/CreatorNav";
import ApplyCodeInput from "@/components/become/ApplyCodeInput";
import { FIELD_CLASS } from "@/components/become/ApplyField";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const Route = createFileRoute("/become-ambassador/apply")({
  ssr: false,
  head: () => ({ meta: [{ title: "Join D'Ah Glow Creators" }] }),
  component: ApplyPage,
});

function ApplyPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/apply/status")
      .then((response) => response.json())
      .then((data) => {
        if (!active) return;
        if (data?.has_application && data.status && data.status !== "draft") {
          navigate({ to: "/become-ambassador/status" });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const requestCode = async (target = email) => {
    const value = String(target || "").trim().toLowerCase();
    if (!EMAIL_RE.test(value)) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/apply/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false) {
        setError(data.message || "We could not send a code. Please try again.");
        setBusy(false);
        return;
      }
      setEmail(value);
      setCode("");
      setStep("code");
      setResendIn(40);
      setNotice(`We sent a six-digit code to ${value}.`);
    } catch {
      setError("We could not send a code. Check your connection and try again.");
    }
    setBusy(false);
  };

  const verify = async (value = code) => {
    const digits = String(value || "").replace(/\D/g, "").slice(0, 6);
    if (digits.length !== 6 || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/apply/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: digits }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false) {
        setError(data.message || "That code did not work. Please try again.");
        setBusy(false);
        return;
      }
      if (data.status && data.status !== "draft") {
        navigate({ to: "/become-ambassador/status" });
        return;
      }
      navigate({ to: "/become-ambassador/apply/form" });
    } catch {
      setError("We could not verify that code. Check your connection and try again.");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#1a202c]">
      <CreatorNav backTo="/become-ambassador" showJoin={false} />

      <div className="mx-auto w-full max-w-[460px] px-4 pb-20 pt-14 sm:px-6">
        {step === "email" ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              requestCode();
            }}
          >
            <h1 className="text-center text-[28px] font-extrabold uppercase leading-tight tracking-[-0.01em] sm:text-[32px]">
              What&apos;s your email?
            </h1>
            <p className="mt-2 text-center text-[12.5px] leading-relaxed text-[#718096]">
              We&apos;ll send you a code to verify your identity.
            </p>

            <div className="mt-9">
              <label htmlFor="apply-email" className="block text-[12.5px] font-semibold">
                Email <span className="text-[#e53e3e]">*</span>
              </label>
              <input
                id="apply-email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                autoComplete="email"
                inputMode="email"
                placeholder="you@email.com"
                className={`${FIELD_CLASS} mt-2`}
              />
            </div>

            {error ? <p className="mt-4 text-[12.5px] text-[#c53030]">{error}</p> : null}

            <button
              type="submit"
              disabled={busy}
              className="mt-7 flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#111111] text-[14px] font-semibold text-white transition hover:bg-black disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending your code
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="mt-6 text-center text-[11.5px] leading-relaxed text-[#a0aec0]">
              By continuing you agree to the D&apos;Ah Glow Creators program terms.
            </p>
          </form>
        ) : (
          <div>
            <h1 className="text-center text-[28px] font-extrabold uppercase leading-tight tracking-[-0.01em] sm:text-[32px]">
              Check your inbox
            </h1>
            <p className="mt-2 text-center text-[12.5px] leading-relaxed text-[#718096]">
              {notice || `We sent a six-digit code to ${email}.`} It expires in 10 minutes.
            </p>

            <div className="mt-9">
              <ApplyCodeInput
                value={code}
                onChange={(value) => {
                  setCode(value);
                  setError("");
                }}
                onComplete={verify}
                disabled={busy}
                invalid={Boolean(error)}
              />
            </div>

            {error ? (
              <p className="mt-4 text-center text-[12.5px] text-[#c53030]">{error}</p>
            ) : null}

            <button
              type="button"
              onClick={() => verify(code)}
              disabled={busy || code.length !== 6}
              className="mt-7 flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#111111] text-[14px] font-semibold text-white transition hover:bg-black disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying
                </>
              ) : (
                "Verify and continue"
              )}
            </button>

            <div className="mt-6 flex items-center justify-between text-[12px]">
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setCode("");
                  setError("");
                  setNotice("");
                }}
                className="text-[#718096] transition hover:text-[#1a202c]"
              >
                Use a different email
              </button>
              <button
                type="button"
                onClick={() => requestCode()}
                disabled={resendIn > 0 || busy}
                className="font-semibold text-[#1a202c] transition hover:underline disabled:text-[#a0aec0]"
              >
                {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}