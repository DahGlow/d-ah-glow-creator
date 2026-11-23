import { Link } from "@tanstack/react-router";
import { CheckCircle2, Clock, RefreshCw, XCircle } from "lucide-react";

function formatDate(value) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleString("en-US", {
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    });
  } catch {
    return "";
  }
}

export default function StatusCard({ loading, data, onRefresh }) {
  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#e2e8f0] border-t-[#111]" />
      </div>
    );
  }

  if (!data?.has_application) {
    return (
      <div className="text-center">
        <h1 className="text-[26px] font-extrabold uppercase tracking-[-0.01em] sm:text-[30px]">
          No application yet
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-[#718096]">
          We could not find an application from this browser. Start one with your email.
        </p>
        <Link
          to="/become-ambassador/apply"
          className="mt-7 inline-flex rounded-full bg-[#111111] px-7 py-3.5 text-[13.5px] font-semibold text-white transition hover:bg-black"
        >
          Start my application
        </Link>
      </div>
    );
  }

  if (data.status === "approved") {
    return (
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f0fff4] text-[#2f855a]">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-[26px] font-extrabold uppercase tracking-[-0.01em] sm:text-[30px]">
          You&apos;re approved
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-[#4a5568]">
          Welcome to D&apos;Ah Glow Creators{data.first_name ? `, ${data.first_name}` : ""}. Sign in with{" "}
          <span className="font-semibold text-[#1a202c]">{data.email}</span> to get your referral links.
        </p>
        <Link
          to="/login"
          className="mt-7 inline-flex rounded-full bg-[#111111] px-8 py-4 text-[14px] font-semibold text-white transition hover:bg-black"
        >
          Go to the portal
        </Link>
      </div>
    );
  }

  if (data.status === "rejected") {
    return (
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#fff5f5] text-[#c53030]">
          <XCircle className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-[26px] font-extrabold uppercase tracking-[-0.01em] sm:text-[30px]">
          Not approved this time
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-[#4a5568]">
          {data.note ||
            "We could not approve this application right now. Reach out to your D'Ah Glow ambassador manager for details."}
        </p>
        <Link
          to="/become-ambassador"
          className="mt-7 inline-flex rounded-full border border-[#e2e8f0] px-7 py-3.5 text-[13.5px] font-semibold text-[#1a202c] transition hover:bg-[#f7f7f7]"
        >
          Back to the program
        </Link>
      </div>
    );
  }

  return (
    <div className="text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f7f7f7] text-[#1a202c]">
        <Clock className="h-7 w-7" />
      </span>
      <h1 className="mt-5 text-[26px] font-extrabold uppercase tracking-[-0.01em] sm:text-[30px]">
        Application received
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-[#4a5568]">
        Thanks{data.first_name ? `, ${data.first_name}` : ""}. We review every application within 48 hours. Come
        back to this page with this browser to see the decision.
      </p>

      <div className="mx-auto mt-7 max-w-sm rounded-2xl border border-[#ececec] px-5 py-4 text-left">
        <div className="flex items-center justify-between gap-3 text-[12px]">
          <span className="text-[#718096]">Submitted</span>
          <span className="font-medium text-[#1a202c]">{formatDate(data.submitted_at)} UTC</span>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-3 text-[12px]">
          <span className="text-[#718096]">Decision by</span>
          <span className="font-medium text-[#1a202c]">{formatDate(data.decision_due_at)} UTC</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#e2e8f0] px-5 py-2.5 text-[12.5px] font-semibold text-[#1a202c] transition hover:bg-[#f7f7f7]"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Check for a decision
      </button>
    </div>
  );
}