import { useNavigate } from "@tanstack/react-router";
import {
  ChevronDown,
  LayoutGrid,
  LifeBuoy,
  Link2,
  LogOut,
  ReceiptText,
  UserRound,
  Wallet,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Avatar from "@/components/creator/Avatar";
import { useCreatorSession } from "@/lib/creatorSession";
import { creatorAuth } from "@/lib/creatorApi";
import { percent } from "@/lib/format";

const ITEMS = [
  { label: "Overview", to: "/", icon: LayoutGrid },
  { label: "My links", to: "/links", icon: Link2 },
  { label: "My earnings", to: "/earnings", icon: Wallet },
  { label: "Payout history", to: "/payouts", icon: ReceiptText },
  { label: "My profile", to: "/profile", icon: UserRound },
  { label: "Help & support", to: "/support", icon: LifeBuoy },
];

export default function ProfileMenu({ variant = "avatar" }) {
  const { session, refresh } = useCreatorSession();
  const navigate = useNavigate();
  const profile = session?.profile || {};
  const displayName = profile.display_name || profile.username || "Creator";
  const username = profile.username ? `@${profile.username}` : session?.email || "";

  const logout = async () => {
    await creatorAuth.logout();
    await refresh();
    navigate({ to: "/login" });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {variant === "card" ? (
          <button
            type="button"
            className="glass-tile flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-white/[0.08]"
          >
            <Avatar name={profile.display_name} username={profile.username} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-medium text-white/90">{displayName}</span>
              <span className="block truncate text-[11px] text-white/40">{username}</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/35" />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Account menu"
            className="rounded-full transition hover:opacity-85"
          >
            <Avatar name={profile.display_name} username={profile.username} size="sm" />
          </button>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-[280px] rounded-2xl border-white/12 bg-[#0b0b10]/90 p-1.5 text-white shadow-2xl backdrop-blur-2xl"
      >
        <DropdownMenuLabel className="p-3 font-normal">
          <div className="flex items-center gap-3">
            <Avatar name={profile.display_name} username={profile.username} />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-white">{displayName}</p>
              <p className="truncate text-[11px] text-white/45">{username}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-emerald-400/12 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-emerald-300/90">
              {profile.status || "active"}
            </span>
            {profile.commission_rate !== undefined && profile.commission_rate !== null ? (
              <span className="rounded-full bg-white/8 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-white/60">
                {percent(profile.commission_rate)} commission
              </span>
            ) : null}
          </div>
          {session?.email ? (
            <p className="mt-2 truncate text-[11px] text-white/35">{session.email}</p>
          ) : null}
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="bg-white/10" />

        {ITEMS.map((item) => (
          <DropdownMenuItem
            key={item.to}
            onSelect={() => navigate({ to: item.to })}
            className="cursor-pointer gap-2.5 rounded-xl px-3 py-2.5 text-[13px] text-white/75 focus:bg-white/10 focus:text-white"
          >
            <item.icon className="h-4 w-4 text-white/45" />
            {item.label}
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator className="bg-white/10" />

        <DropdownMenuItem
          onSelect={logout}
          className="cursor-pointer gap-2.5 rounded-xl px-3 py-2.5 text-[13px] text-red-300/90 focus:bg-red-400/10 focus:text-red-200"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}