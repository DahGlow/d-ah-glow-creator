import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { HandCoins, LifeBuoy, Link2, Menu, Settings, Sparkles, TrendingUp, Wallet } from "lucide-react";
import Avatar from "@/components/creator/Avatar";
import BackgroundVideo from "@/components/creator/BackgroundVideo";
import LegalMenu from "@/components/creator/LegalMenu";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useAppearance } from "@/lib/appearance";
import { useCreatorSession } from "@/lib/creatorSession";
import { cn } from "@/lib/utils";

// Plain (reduced motion) keeps the three-item sidebar; the glass appearance
// shows the full creator navigation.
const NAV_PLAIN = [
  { label: "Ambassador", to: "/", icon: HandCoins },
  { label: "Inspiration", to: "/inspiration", icon: Sparkles },
  { label: "Profile", to: "/profile", icon: Settings },
];

const NAV_GLASS = [
  { label: "Ambassador", to: "/", icon: HandCoins },
  { label: "Inspiration", to: "/inspiration", icon: Sparkles },
  { label: "Links", to: "/links", icon: Link2 },
  { label: "Earnings", to: "/earnings", icon: TrendingUp },
  { label: "Payouts", to: "/payouts", icon: Wallet },
  { label: "Profile", to: "/profile", icon: Settings },
  { label: "Support", to: "/support", icon: LifeBuoy },
];

function isActive(pathname, to) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

function profileName(profile) {
  return profile?.display_name || profile?.username || "Creator";
}

function Brand({ compact = false }) {
  const { session } = useCreatorSession();
  const profile = session?.profile || {};
  return (
    <Link to="/" className="flex items-center gap-3">
      <Avatar name={profile.display_name} username={profile.username} size={compact ? "sm" : "md"} />
      <span className="min-w-0">
        <span className="block truncate text-[12.5px] font-semibold uppercase tracking-[0.22em] text-neutral-900">
          D&apos;Ah Glow
        </span>
        <span className="block text-[9.5px] uppercase tracking-[0.3em] text-neutral-400">Creator</span>
      </span>
    </Link>
  );
}

function NavItem({ item, active, onNavigate }) {
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition",
        active
          ? "bg-neutral-100 font-semibold text-neutral-900"
          : "font-medium text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900"
      )}
    >
      <item.icon className={cn("h-4 w-4", active ? "text-neutral-900" : "text-neutral-400")} />
      {item.label}
    </Link>
  );
}

function UserCard() {
  const { session } = useCreatorSession();
  const profile = session?.profile || {};
  return (
    <Link
      to="/profile"
      className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-3 py-2.5 transition hover:bg-neutral-50"
    >
      <Avatar name={profile.display_name} username={profile.username} size="sm" />
      <span className="min-w-0">
        <span className="block truncate text-[12.5px] font-medium text-neutral-900">
          {profileName(profile)}
        </span>
        {profile.username ? (
          <span className="block truncate text-[11px] text-neutral-500">@{profile.username}</span>
        ) : null}
      </span>
    </Link>
  );
}

function WelcomeBar() {
  const { session } = useCreatorSession();
  const profile = session?.profile || {};
  return (
    <div className="mb-7 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[9.5px] font-medium uppercase tracking-[0.26em] text-white/45">Welcome back</p>
        <p className="mt-1.5 truncate font-display text-[25px] leading-none text-white sm:text-[28px]">
          {profileName(profile)}
        </p>
      </div>
      <Link to="/profile" aria-label="Your profile" className="shrink-0">
        <Avatar name={profile.display_name} username={profile.username} />
      </Link>
    </div>
  );
}

export default function CreatorShell({ children }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);
  const { reduceMotion } = useAppearance();
  const glass = !reduceMotion;
  const nav = glass ? NAV_GLASS : NAV_PLAIN;

  // Plain mode also lightens portalled dialogs, which live outside this tree.
  useEffect(() => {
    document.body.classList.toggle("portal-light", reduceMotion);
    return () => document.body.classList.remove("portal-light");
  }, [reduceMotion]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <div
      className={cn(
        "relative min-h-screen",
        glass ? "theme-glass" : "portal-light bg-white text-neutral-900"
      )}
    >
      {glass ? <BackgroundVideo /> : null}

      <div className="relative z-10 mx-auto flex w-full max-w-[1360px]">
        <aside
          className={cn(
            "sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col px-6 py-8 lg:flex",
            glass
              ? "border-r border-white/10 bg-black/25 backdrop-blur-2xl"
              : "border-r border-neutral-200"
          )}
        >
          <Brand />

          <nav className="mt-10 space-y-1">
            {nav.map((item) => (
              <NavItem key={item.to} item={item} active={isActive(pathname, item.to)} />
            ))}
          </nav>

          <div className="mt-auto space-y-4 pt-8">
            {glass ? <UserCard /> : null}
            <LegalMenu />
            <p className="px-3 text-[10.5px] leading-relaxed text-neutral-400">
              © 2026 D&apos;Ah Glow. All rights reserved.
            </p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header
            className={cn(
              "sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 lg:hidden",
              glass
                ? "border-b border-white/10 bg-black/30 backdrop-blur-xl"
                : "border-b border-neutral-200 bg-white"
            )}
          >
            <Brand compact />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full border",
                glass ? "border-white/20 text-white/80" : "border-neutral-200 text-neutral-700"
              )}
            >
              <Menu className="h-4 w-4" />
            </button>
          </header>

          <main
            className={cn(
              "mx-auto w-full px-4 pb-16 sm:px-7 lg:px-12",
              glass ? "max-w-[980px] pt-6 lg:pt-8" : "max-w-[880px] pt-5 lg:pt-10"
            )}
          >
            {glass ? <WelcomeBar /> : null}
            {children}
          </main>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="left"
          className={cn(
            "w-[290px] p-0",
            glass
              ? "theme-glass border-white/10 bg-black/40 text-white backdrop-blur-2xl"
              : "border-neutral-200 bg-white text-neutral-900"
          )}
        >
          <SheetTitle className="sr-only">Creator menu</SheetTitle>
          <div className="flex h-full flex-col px-6 py-7">
            <Brand />
            <nav className="mt-8 space-y-1">
              {nav.map((item) => (
                <NavItem
                  key={item.to}
                  item={item}
                  active={isActive(pathname, item.to)}
                  onNavigate={() => setMenuOpen(false)}
                />
              ))}
            </nav>
            <div className="mt-auto space-y-4 pt-8">
              {glass ? <UserCard /> : null}
              <LegalMenu onNavigate={() => setMenuOpen(false)} />
              <p className="px-3 text-[10.5px] leading-relaxed text-neutral-400">
                © 2026 D&apos;Ah Glow. All rights reserved.
              </p>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}