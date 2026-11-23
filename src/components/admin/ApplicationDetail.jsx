import { useState } from "react";
import { ArrowLeft, Check, KeyRound, Loader2, X } from "lucide-react";

const STATUS_STYLE = {
  pending: "bg-amber-300/15 text-amber-200",
  approved: "bg-emerald-300/15 text-emerald-200",
  rejected: "bg-red-300/15 text-red-200",
};

const FIELD =
  "w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-[12.5px] text-white outline-none transition placeholder:text-white/30 focus:border-[#ebc9a0]/60 focus:bg-white/[0.09]";

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    });
  } catch {
    return "—";
  }
}

function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/8 py-2.5 last:border-0">
      <span className="text-[11.5px] text-white/40">{label}</span>
      <span className="max-w-[62%] break-words text-right text-[12.5px] text-white/85">{value || "—"}</span>
    </div>
  );
}

function yesNo(value) {
  if (value === true) return "Yes";
  if (value === false) return "No";
  return "—";
}

export default function ApplicationDetail({ application, saving, error, onBack, onDecide }) {
  const [note, setNote] = useState(application.reviewer_note || "");
  const [token, setToken] = useState("");

  const isPending = application.status === "pending";
  const isApproved = application.status === "approved";

  const handles = (application.extra_handles || []).filter((row) => row?.handle);
  const links = (application.other_links || []).filter((row) => row?.url);

  return (
    <section className="glass rounded-3xl p-5 sm:p-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 flex items-center gap-1.5 text-[11.5px] text-white/45 transition hover:text-white/80 xl:hidden"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All applications
      </button>

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate font-display text-[22px] leading-tight text-white">
            {[application.first_name, application.last_name].filter(Boolean).join(" ") || application.email}
          </h2>
          <p className="mt-1 truncate text-[12px] text-white/45">{application.email}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
            STATUS_STYLE[application.status] || "bg-white/10 text-white/70"
          }`}
        >
          {application.status}
        </span>
      </div>

      <div className="mt-5">
        <Row label="Phone" value={application.phone} />
        <Row label="US tax resident" value={yesNo(application.tax_resident_us)} />
        {application.tax_resident_us === false ? (
          <>
            <Row label="Creates content from the US" value={yesNo(application.posting_from_us)} />
            <Row label="Based in" value={application.country} />
          </>
        ) : null}
        <Row
          label="Brands"
          value={(application.brands || []).map((brand) => (brand === "men" ? "D'Ah Glow Men's" : "D'Ah Glow Women's")).join(", ")}
        />
        <Row label="Instagram" value={application.instagram} />
        <Row label="TikTok" value={application.tiktok} />
        <Row
          label="More handles"
          value={handles.map((row) => `${row.platform} ${row.handle}`).join(" · ")}
        />
        <Row label="Posts elsewhere" value={yesNo(application.posts_elsewhere)} />
        <Row label="Other links" value={links.map((row) => `${row.platform} ${row.url}`).join(" · ")} />
        <Row
          label="Birthday"
          value={[application.birth_month, application.birth_day, application.birth_year].filter(Boolean).join("/")}
        />
        <Row
          label="Agreements"
          value={
            application.terms_accepted && application.arbitration_accepted ? "Terms + arbitration accepted" : "Incomplete"
          }
        />
        <Row label="Submitted" value={`${formatDate(application.submitted_at)} UTC`} />
        <Row label="Reviewed" value={application.reviewed_at ? `${formatDate(application.reviewed_at)} UTC` : null} />
        <Row label="Token stored" value={application.token_hint ? `····${application.token_hint}` : null} />
      </div>

      {error ? (
        <p className="mt-4 rounded-xl border border-red-300/20 bg-red-400/8 px-3.5 py-2.5 text-[12px] leading-relaxed text-red-200/85">
          {error}
        </p>
      ) : null}

      {isPending || isApproved ? (
        <div className="mt-5 space-y-3">
          <div>
            <label className="label-xs block">Ambassador token (from the store admin)</label>
            <div className="relative mt-2">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/35" />
              <input
                value={token}
                onChange={(event) => setToken(event.target.value)}
                placeholder="amb_..."
                spellCheck={false}
                autoComplete="off"
                className={`${FIELD} pl-9 font-mono`}
              />
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-white/35">
              Generate it in the D&apos;Ah Glow store admin (Admin → Ambassadors → Generate API token), then paste it
              here so the ambassador can sign in without activating manually.
            </p>
          </div>

          <div>
            <label className="label-xs block">Note to the applicant</label>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={2}
              placeholder="Optional"
              className={`${FIELD} mt-2 resize-none`}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {isPending ? (
              <>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => onDecide("approve", note, token)}
                  className="gold-btn flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl text-[12.5px] font-semibold disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  Approve
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => onDecide("reject", note, "")}
                  className="glass-btn flex h-11 items-center justify-center gap-1.5 rounded-xl px-4 text-[12.5px] text-red-200 disabled:opacity-50"
                >
                  <X className="h-4 w-4" />
                  Reject
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={saving || !token.trim()}
                onClick={() => onDecide("save_token", note, token)}
                className="glass-btn flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl text-[12.5px] font-medium disabled:opacity-40"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                Save token
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
          <p className="label-xs">Review note</p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/70">
            {application.reviewer_note || "No note was left."}
          </p>
        </div>
      )}
    </section>
  );
}