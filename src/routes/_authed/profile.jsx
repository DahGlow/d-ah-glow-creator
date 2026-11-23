import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Lock, Pencil, ShieldCheck } from "lucide-react";
import Avatar from "@/components/creator/Avatar";
import GlassCard from "@/components/creator/GlassCard";
import ProfileFieldDialog from "@/components/creator/ProfileFieldDialog";
import { PageHeading, SectionHeading } from "@/components/creator/Headings";
import { useCreatorSession } from "@/lib/creatorSession";
import { creatorAuth } from "@/lib/creatorApi";
import { formatDate, money, percent } from "@/lib/format";

export const Route = createFileRoute("/_authed/profile")({
  head: () => ({ meta: [{ title: "Profile · D'Ah Glow Creator" }] }),
  component: ProfilePage,
});

function Field({ label, value, onEdit }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/8 px-4 py-3.5 last:border-0">
      <div className="min-w-0">
        <p className="label-xs">{label}</p>
        <p className="mt-1 whitespace-pre-line break-words text-[13px] text-white/85">
          {value || "Not set"}
        </p>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="glass-btn flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px]"
      >
        <Pencil className="h-3 w-3" />
        Edit
      </button>
    </div>
  );
}

function ProfilePage() {
  const { session, refresh } = useCreatorSession();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(null);

  const profile = session?.profile || {};
  const settings = session?.settings || {};
  const socials = [profile.instagram ? `Instagram · @${profile.instagram}` : null, profile.tiktok ? `TikTok · @${profile.tiktok}` : null]
    .filter(Boolean)
    .join("\n");

  const logout = async () => {
    await creatorAuth.logout();
    await refresh();
    navigate({ to: "/login" });
  };

  return (
    <div className="space-y-5">
      <PageHeading title="My profile" description="Your ambassador account with D'Ah Glow." />

      <GlassCard className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-4 border-b border-white/8 bg-gradient-to-r from-white/[0.06] to-transparent px-5 py-6">
          <Avatar
            name={profile.display_name}
            username={profile.username}
            size="lg"
            className="shadow-lg"
          />
          <div className="min-w-0">
            <p className="font-display text-[26px] leading-tight text-white">
              {profile.display_name || profile.username || "Creator"}
            </p>
            <p className="mt-0.5 text-[12.5px] text-white/45">
              {profile.username ? `@${profile.username}` : session?.email}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-emerald-400/12 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-emerald-300/90">
                {profile.status || "active"}
              </span>
              {profile.commission_rate !== undefined && profile.commission_rate !== null ? (
                <span className="rounded-full bg-white/8 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-white/60">
                  {percent(profile.commission_rate)} commission
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="px-1 py-1">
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
      </GlassCard>

      <GlassCard className="p-5">
        <SectionHeading title="Account" hint="Set by D'Ah Glow" />
        <div className="mt-3 space-y-2.5 text-[12.5px]">
          <div className="flex items-center justify-between border-b border-white/8 pb-2.5">
            <span className="text-white/45">Commission rate</span>
            <span className="text-white/85">
              {profile.commission_rate !== undefined && profile.commission_rate !== null
                ? percent(profile.commission_rate)
                : "—"}
            </span>
          </div>
          <div className="flex items-center justify-between border-b border-white/8 pb-2.5">
            <span className="text-white/45">Minimum payout</span>
            <span className="text-white/85">
              {settings.min_payout !== undefined ? money(settings.min_payout) : "—"}
            </span>
          </div>
          <div className="flex items-center justify-between border-b border-white/8 pb-2.5">
            <span className="text-white/45">Creator access</span>
            <span className="text-white/85">
              {session?.access?.token_hint ? `Token •••• ${session.access.token_hint}` : "Not activated"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/45">Activated on</span>
            <span className="text-white/85">
              {profile.activated_at ? formatDate(profile.activated_at) : "—"}
            </span>
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-3 sm:grid-cols-2">
        <GlassCard className="p-5">
          <SectionHeading title="Managed by D'Ah Glow" />
          <div className="mt-3 flex gap-2.5">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-white/35" />
            <p className="text-[12px] leading-relaxed text-white/45">
              Your username, commission rate and account status stay read-only. Ask your ambassador
              manager to change them in the D&apos;Ah Glow admin.
            </p>
          </div>
          <Link
            to="/support"
            className="glass-btn mt-4 flex h-10 items-center justify-center rounded-xl text-[12px]"
          >
            Contact your manager
          </Link>
        </GlassCard>

        <GlassCard className="p-5">
          <SectionHeading title="Security" />
          <div className="mt-3 flex gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300/70" />
            <p className="text-[12px] leading-relaxed text-white/45">
              You sign in with a one-time code emailed to your account. Your ambassador access token is
              stored on our server and never in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="glass-btn mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl text-[12px] text-red-200/85"
          >
            <LogOut className="h-3.5 w-3.5" />
            Log out
          </button>
        </GlassCard>
      </div>

      {editing ? (
        <ProfileFieldDialog
          key={editing.title}
          title={editing.title}
          description={editing.description}
          fields={editing.fields}
          onClose={() => setEditing(null)}
          onSaved={refresh}
        />
      ) : null}
    </div>
  );
}