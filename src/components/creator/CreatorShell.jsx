import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { HandCoins, Menu, Settings, Sparkles } from "lucide-react";
import Avatar from "@/components/creator/Avatar";
import LegalMenu from "@/components/creator/LegalMenu";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useCreatorSession } from "@/lib/creatorSession";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Ambassador", to: "/", icon: HandCoins },
  { label: "Inspiration", to: "/inspiration", icon: Sparkles },
  { label: "Profile", to: "/profile", icon: Settings },
];

function isActive(pathname, to) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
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

export default function CreatorShell({ children }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);

  // The shell owns the light skin; body keeps it so portalled dialogs match.
  useEffect(() => {
    document.body.classList.add("portal-light");
    return () => document.body.classList.remove("portal-light");
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <div className="portal-light relative min-h-screen bg-white text-neutral-900">
      <div className="mx-auto flex w-full max-w-[1360px]">
        <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col border-r border-neutral-200 px-6 py-8 lg:flex">
          <Brand />

          <nav className="mt-10 space-y-1">
            {NAV.map((item) => (
              <NavItem key={item.to} item={item} active={isActive(pathname, item.to)} />
            ))}
          </nav>

          <div className="mt-auto space-y-4 pt-8">
            <LegalMenu />
            <p className="px-3 text-[10.5px] leading-relaxed text-neutral-400">
              © 2026 D&apos;Ah Glow. All rights reserved.
            </p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 py-3 lg:hidden">
            <Brand compact />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-700"
            >
              <Menu className="h-4 w-4" />
            </button>
          </header>

          <main className="mx-auto w-full max-w-[880px] px-4 pb-16 pt-5 sm:px-7 lg:px-12 lg:pt-10">
            {children}
          </main>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-[290px] border-neutral-200 bg-white p-0 text-neutral-900">
          <SheetTitle className="sr-only">Creator menu</SheetTitle>
          <div className="flex h-full flex-col px-6 py-7">
            <Brand />
            <nav className="mt-8 space-y-1">
              {NAV.map((item) => (
                <NavItem
                  key={item.to}
                  item={item}
                  active={isActive(pathname, item.to)}
                  onNavigate={() => setMenuOpen(false)}
                />
              ))}
            </nav>
            <div className="mt-auto space-y-4 pt-8">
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