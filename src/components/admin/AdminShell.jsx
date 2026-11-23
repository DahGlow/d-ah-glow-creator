import { Inbox, LogOut } from "lucide-react";

export default function AdminShell({ children, pendingCount, onSignOut }) {
  return (
    <div className="min-h-screen bg-background text-white">
      <div className="lg:grid lg:min-h-screen lg:grid-cols-[248px_1fr]">
        <aside className="border-b border-white/10 bg-black/20 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-3 px-5 py-4 lg:flex-col lg:items-stretch lg:py-6">
            <div>
              <p className="font-display text-[18px] leading-none tracking-[0.26em] text-white/90">D&apos;AH GLOW</p>
              <p className="mt-1.5 text-[9px] uppercase tracking-[0.34em] text-white/40">Admin</p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="glass-btn flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] lg:mt-7 lg:w-full lg:justify-center"
            >
              <LogOut className="h-3 w-3" />
              Sign out
            </button>
          </div>

          <nav className="px-3 pb-4 lg:pb-0">
            <span className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2.5 text-[12.5px] font-medium text-white">
              <Inbox className="h-4 w-4" />
              Applications
              {pendingCount ? (
                <span className="ml-auto rounded-full bg-[#ebc9a0] px-2 py-0.5 text-[10px] font-bold text-[#1a1207]">
                  {pendingCount}
                </span>
              ) : null}
            </span>
          </nav>
        </aside>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}