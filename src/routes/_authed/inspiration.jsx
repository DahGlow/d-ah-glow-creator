import { useEffect } from "react";
import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { PageHeading } from "@/components/creator/Headings";
import { INSPIRATION_TOPICS } from "@/lib/inspiration";
import { markStarted } from "@/lib/getStarted";

export const Route = createFileRoute("/_authed/inspiration")({
  head: () => ({ meta: [{ title: "Inspiration · D'Ah Glow Creator" }] }),
  component: InspirationLayout,
});

function InspirationLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    markStarted("inspired");
  }, []);

  return (
    <div className="space-y-5">
      <PageHeading
        title="Inspiration"
        description="Top creator strategies, hooks and formats you can film today."
      />

      <div className="-mx-4 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:px-0">
        <nav className="flex min-w-max items-center gap-1 border-b border-white/10 pb-2">
          {INSPIRATION_TOPICS.map((topic) => {
            const active = pathname === `/inspiration/${topic.slug}`;
            return (
              <Link
                key={topic.slug}
                to="/inspiration/$topic"
                params={{ topic: topic.slug }}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] transition ${
                  active
                    ? "bg-white/12 text-white"
                    : "text-white/45 hover:bg-white/5 hover:text-white/80"
                }`}
              >
                {topic.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <Outlet />
    </div>
  );
}