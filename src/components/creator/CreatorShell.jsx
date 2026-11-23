import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  HandCoins,
  LifeBuoy,
  Megaphone,
  ReceiptText,
  Settings,
  Sparkles,
  Wallet,
} from "lucide-react";
import BackgroundVideo from "@/components/creator/BackgroundVideo";
import ProfileMenu from "@/components/creator/ProfileMenu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useCreatorSession } from "@/lib/creatorSession";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Ambassador", to: "/", icon: HandCoins },
  { label: "Inspiration", to: "/inspiration", icon: Sparkles },
  { label: "Links", to: "/links", icon: Megaphone },
  { label: "Earnings", to: "/earnings", icon: Wallet },
  { label: "Payouts", to: "/payouts", icon: ReceiptText },
  { label: "Profile", to: "/profile", icon: Settings },
  { label: "Support", to: "/support", icon: LifeBuoy },
];

const MOBILE_NAV = NAV.filter((item) =>
  ["/", "/inspiration", "/links", "/profile"].includes(item.to)
);

function isActive(pathname, to) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

function NavItem({ item, active, compact = false }) {
  return (
    <Link
      to={item.to}
      className={cn(
        "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-[13px] transition",
        active
          ? "border-white/15 bg-white/10 text-white"
          : "border-transparent text-white/55 hover:bg-white/5 hover:text-white/85",
        compact && "flex-1 flex-col gap-1 rounded-none border-0 px-1 py-1.5 text-[10px]"
      )}
    >
      <item.icon className={cn("h-4 w-4", active ? "text-[#ebc9a0]" : "text-white/40", compact && "h-5 w-5")} />
      <span className={cn(compact && "tracking-wide")}>{compact ? item.label.split(" ")[0] : item.label}</span>
    </Link>
  );
}

export default function CreatorShell({ children }) {
  const { session } = useCreatorSession();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const profile = session?.profile || {};
  const displayName = profile.display_name || profile.username || "Creator";

  return (
    <div className="relative min-h-screen w-full text-white">
      <BackgroundVideo overlay="light" />

      <div className="relative z-10 flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-[252px] shrink-0 flex-col border-r border-white/10 bg-white/[0.035] px-5 py-7 backdrop-blur-2xl lg:flex">
          <Link to="/" className="flex flex-col gap-1 px-1">
            <span className="font-display text-[19px] leading-none tracking-[0.28em] text-white/95">
              D&apos;AH GLOW
            </span>
            <span className="text-[9px] uppercase tracking-[0.44em] text-white/40">Creator</span>
          </Link>

          <nav className="mt-9 flex flex-col gap-1">
            {NAV.map((item) => (
              <NavItem key={item.to} item={item} active={isActive(pathname, item.to)} />
            ))}
          </nav>

          <div className="mt-auto space-y-3">
            <ProfileMenu variant="card" />
            <div className="flex items-center justify-between px-1 text-[10px] text-white/25">
              <span>Legal &amp; policies</span>
              <span>© 2026</span>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-white/8 bg-black/25 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-10">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.24em] text-white/35">Welcome back</p>
              <p className="truncate font-display text-[20px] leading-tight text-white">{displayName}</p>
            </div>

            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="Notifications"
                    className="glass-btn flex h-9 w-9 items-center justify-center rounded-full"
                  >
                    <Bell className="h-4 w-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  sideOffset={10}
                  className="w-[260px] rounded-2xl border-white/12 bg-[#0b0b10]/90 p-4 text-white backdrop-blur-2xl"
                >
                  <p className="label-xs">Notifications</p>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">
                    You&apos;re all caught up. New commissions and payout updates from D&apos;Ah Glow will
                    appear here.
                  </p>
                </PopoverContent>
              </Popover>
              <ProfileMenu />
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12">
            {children}
          </main>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-black/45 backdrop-blur-2xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-stretch justify-between px-3 pb-[max(env(safe-area-inset-bottom),0.4rem)] pt-1.5">
          {MOBILE_NAV.map((item) => (
            <NavItem key={item.to} item={item} active={isActive(pathname, item.to)} compact />
          ))}
        </div>
      </nav>
    </div>
  );
}