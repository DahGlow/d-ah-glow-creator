import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Lock, ShieldCheck } from "lucide-react";
import Avatar from "@/components/creator/Avatar";
import GlassCard from "@/components/creator/GlassCard";
import { PageHeading, SectionHeading } from "@/components/creator/Headings";
import { useCreatorSession } from "@/lib/creatorSession";
import { creatorAuth } from "@/lib/creatorApi";
import { formatDate, money, percent } from "@/lib/format";

export const Route = createFileRoute("/_authed/profile")({
  head: () => ({ meta: [{ title: "Profile · D'Ah Glow Creator" }] }),
  component: ProfilePage,
});

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/8 py-3 last:border-0">
      <span className="label-xs shrink-0">{label}</span>
      <span className="min-w-0 truncate text-right text-[12.5px] text-white/85">{value || "—"}</span>
    </div>
  );
}

function ProfilePage() {
  const { session, refresh } = useCreatorSession();
  const navigate = useNavigate();
  const profile = session?.profile || {};
  const settings = session?.settings || {};

  const logout = async () => {
    await creatorAuth.logout();
    await refresh();
    navigate({ to: "/login" });
  };

  return (
    <div className="space-y-6">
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

        <div className="px-5 py-2">
          <Row label="Full legal name" value={profile.display_name} />
          <Row label="Username" value={profile.username ? `@${profile.username}` : ""} />
          <Row label="Email" value={session?.email} />
          <Row label="Country" value={profile.country} />
          <Row label="Status" value={profile.status} />
          <Row
            label="Commission rate"
            value={
              profile.commission_rate !== undefined && profile.commission_rate !== null
                ? percent(profile.commission_rate)
                : ""
            }
          />
          <Row label="Activated on" value={profile.activated_at ? formatDate(profile.activated_at) : ""} />
          <Row
            label="Attribution window"
            value={settings.attribution_days ? `${settings.attribution_days} days` : ""}
          />
          <Row label="Hold period" value={settings.hold_days ? `${settings.hold_days} days` : ""} />
          <Row
            label="Minimum payout"
            value={settings.min_payout !== undefined ? money(settings.min_payout) : ""}
          />
          <Row
            label="Creator access"
            value={session?.access?.token_hint ? `Token •••• ${session.access.token_hint}` : "Not activated"}
          />
        </div>
      </GlassCard>

      <div className="grid gap-3 sm:grid-cols-2">
        <GlassCard className="p-5">
          <SectionHeading title="Managed by D'Ah Glow" />
          <div className="mt-3 flex gap-2.5">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-white/35" />
            <p className="text-[12px] leading-relaxed text-white/45">
              Your name, email, commission rate and account status are read-only here. Ask your ambassador
              manager to update them in the D&apos;Ah Glow admin.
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
    </div>
  );
}