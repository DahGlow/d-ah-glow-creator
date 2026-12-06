import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronRight, LogOut, Pencil, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import AppearanceToggle from "@/components/creator/AppearanceToggle";
import Avatar from "@/components/creator/Avatar";
import ProfileFieldDialog from "@/components/creator/ProfileFieldDialog";
import useAmbassadorResource from "@/hooks/useAmbassadorResource";
import { useCreatorSession } from "@/lib/creatorSession";
import { creatorAuth } from "@/lib/creatorApi";
import { formatDate, listFrom, money, number, percent } from "@/lib/format";

export const Route = createFileRoute("/_authed/profile")({
  head: () => ({ meta: [{ title: "Profile · D'Ah Glow Creator" }] }),
  component: ProfilePage,
});

function Field({ label, value, onEdit }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-neutral-200 px-4 py-3.5 last:border-0">
      <div className="min-w-0">
        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400">{label}</p>
        <p className="mt-1 whitespace-pre-line break-words text-[13px] text-neutral-900">
          {value || "Not set"}
        </p>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-1.5 text-[11px] font-medium text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-900"
      >
        <Pencil className="h-3 w-3" />
        Edit
      </button>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-neutral-200 px-4 py-3 last:border-0">
      <span className="text-[11.5px] text-neutral-500">{label}</span>
      <span className="text-right text-[12.5px] font-medium text-neutral-900">{value}</span>
    </div>
  );
}

function ProfilePage() {
  const { session, refresh } = useCreatorSession();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(null);
  const payoutsRes = useAmbassadorResource("payouts");

  const profile = session?.profile || {};
  const settings = session?.settings || {};
  const payouts = listFrom(payoutsRes.data, "payouts");
  const latestPayout = payouts[0];
  const firstName = (profile.display_name || profile.username || "creator").split(" ")[0];
  const socials = [
    profile.instagram ? `Instagram · @${profile.instagram}` : null,
    profile.tiktok ? `TikTok · @${profile.tiktok}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const logout = async () => {
    await creatorAuth.logout();
    await refresh();
    navigate({ to: "/login" });
  };

  const replay = () => {
    try {
      window.localStorage.removeItem("dg_getstarted");
    } catch {
      // Storage unavailable: nothing to reset.
    }
    window.dispatchEvent(new Event("dg-getstarted"));
    toast.success("Tutorial reset. Starting from the top.");
    navigate({ to: "/inspiration" });
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-neutral-900 px-6 py-7 text-neutral-50">
        <div className="flex items-center gap-4">
          <Avatar
            name={profile.display_name}
            username={profile.username}
            size="lg"
            className="ring-2 ring-neutral-700"
          />
          <div className="min-w-0">
            <p className="text-[24px] font-semibold leading-tight">Hi, {firstName}</p>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.24em] text-neutral-400">
              Ambassador
            </p>
            <p className="mt-2 truncate text-[12px] text-neutral-400">
              {profile.username ? `@${profile.username}` : session?.email}
            </p>
          </div>
        </div>
      </div>

      <section>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-900">Payouts</h2>
        <div className="mt-3 rounded-2xl border border-neutral-200 bg-white p-5">
          {payoutsRes.loading ? (
            <p className="text-[13px] text-neutral-500">Loading payouts…</p>
          ) : latestPayout ? (
            <>
              <p className="text-[13px] font-medium text-neutral-900">
                {number(payouts.length)} payout {payouts.length === 1 ? "request" : "requests"}
              </p>
              <p className="mt-1 max-w-md text-[11.5px] leading-relaxed text-neutral-500">
                Latest: {money(latestPayout.amount)} · {latestPayout.status || "pending"} ·{" "}
                {formatDate(latestPayout.requested_at || latestPayout.created_date)}
              </p>
            </>
          ) : (
            <>
              <p className="text-[13px] font-medium text-neutral-900">No payouts yet</p>
              <p className="mt-1 max-w-md text-[11.5px] leading-relaxed text-neutral-500">
                When your available balance reaches the minimum and you request a payout, its status
                will show up here.
              </p>
            </>
          )}
          <Link
            to="/payouts"
            className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-medium text-neutral-900"
          >
            View payouts <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </section>

      <Link
        to="/manage-account"
        className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white px-5 py-4 transition hover:bg-neutral-50"
      >
        <span className="min-w-0">
          <span className="block text-[13px] font-medium text-neutral-900">Manage account</span>
          <span className="mt-0.5 block text-[11.5px] leading-relaxed text-neutral-500">
            Tax forms, personal details, business type and your payout bank account.
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400" />
      </Link>

      <section>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-900">
          Account details
        </h2>
        <div className="mt-3 rounded-2xl border border-neutral-200 bg-white">
          <Field
            label="Full legal name"
            value={profile.display_name}
            onEdit={() =>
              setEditing({
                title: "Full legal name",
                description: "Use the name on your government ID. Payouts must match it.",
                fields: [{ name: "display_name", label: "Full legal name", value: profile.display_name }],
              })
            }
          />
          <Field
            label="Phone number"
            value={profile.phone}
            onEdit={() =>
              setEditing({
                title: "Phone number",
                description: "D'Ah Glow only uses this to reach you about your account.",
                fields: [
                  {
                    name: "phone",
                    label: "Phone number",
                    value: profile.phone,
                    type: "tel",
                    placeholder: "+1 555 000 0000",
                  },
                ],
              })
            }
          />
          <Field
            label="Email address"
            value={profile.email || session?.email}
            onEdit={() =>
              setEditing({
                title: "Email address",
                description: "Where D'Ah Glow sends your commission updates.",
                fields: [
                  {
                    name: "email",
                    label: "Email address",
                    value: profile.email || session?.email,
                    type: "email",
                  },
                ],
              })
            }
          />
          <Field
            label="Country"
            value={profile.country}
            onEdit={() =>
              setEditing({
                title: "Country",
                description: "Where you are based. It affects payouts and shipping.",
                fields: [{ name: "country", label: "Country", value: profile.country }],
              })
            }
          />
          <Field
            label="Social media profiles"
            value={socials}
            onEdit={() =>
              setEditing({
                title: "Social media profiles",
                description: "Handles only, without the @.",
                fields: [
                  { name: "instagram", label: "Instagram", value: profile.instagram, placeholder: "yourhandle" },
                  { name: "tiktok", label: "TikTok", value: profile.tiktok, placeholder: "yourhandle" },
                ],
              })
            }
          />
          <Field
            label="Where you will post"
            value={profile.post_channels}
            onEdit={() =>
              setEditing({
                title: "Where you will post",
                description: "The platforms you plan to share your links on.",
                fields: [
                  {
                    name: "post_channels",
                    label: "Platforms",
                    value: profile.post_channels,
                    placeholder: "Instagram, TikTok, YouTube",
                  },
                ],
              })
            }
          />
        </div>
      </section>

      <section>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-900">
          Program details
        </h2>
        <div className="mt-3 rounded-2xl border border-neutral-200 bg-white">
          <Detail
            label="Commission rate"
            value={
              profile.commission_rate !== undefined && profile.commission_rate !== null
                ? percent(profile.commission_rate)
                : "—"
            }
          />
          <Detail
            label="Minimum payout"
            value={settings.min_payout !== undefined ? money(settings.min_payout) : "—"}
          />
          <Detail
            label="Creator access"
            value={session?.access?.token_hint ? `Token •••• ${session.access.token_hint}` : "Not activated"}
          />
          <Detail
            label="Activated on"
            value={profile.activated_at ? formatDate(profile.activated_at) : "—"}
          />
        </div>
      </section>

      <section>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-900">Appearance</h2>
        <div className="mt-3 rounded-2xl border border-neutral-200 bg-white">
          <AppearanceToggle />
        </div>
      </section>

      <section>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-900">
          Help &amp; tutorials
        </h2>
        <div className="mt-3 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white">
          <div className="flex items-center justify-between gap-4 px-4 py-4">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-neutral-900">How to Guide</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-neutral-500">
                Replay the walkthrough and start the checklist from the top.
              </p>
            </div>
            <button
              type="button"
              onClick={replay}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 px-3.5 py-1.5 text-[11.5px] font-medium text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay
            </button>
          </div>
          <Link to="/support" className="flex items-center justify-between gap-4 px-4 py-4">
            <span className="text-[13px] font-medium text-neutral-900">Contact support</span>
            <ChevronRight className="h-4 w-4 text-neutral-300" />
          </Link>
        </div>
      </section>

      <section>
        <div className="rounded-2xl border border-neutral-200 bg-white">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left"
          >
            <span className="flex items-center gap-2.5 text-[13px] font-medium text-red-600">
              <LogOut className="h-4 w-4" />
              Logout
            </span>
            <ChevronRight className="h-4 w-4 text-neutral-300" />
          </button>
        </div>
      </section>

      {editing ? (
        <ProfileFieldDialog
          key={editing.title}
          title={editing.title}
          description={editing.description}
          fields={editing.fields}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await refresh();
          }}
        />
      ) : null}
    </div>
  );
}