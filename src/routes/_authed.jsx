import { useEffect } from "react";
import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import BackgroundVideo from "@/components/creator/BackgroundVideo";
import CreatorShell from "@/components/creator/CreatorShell";
import { CreatorSessionProvider, useCreatorSession } from "@/lib/creatorSession";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  component: CreatorGate,
});

function Splash({ label = "Loading your creator space" }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center text-white">
      <BackgroundVideo />
      <div className="relative z-10 flex flex-col items-center gap-4">
        <span className="font-display text-[20px] tracking-[0.3em] text-white/80">D&apos;AH GLOW</span>
        <span className="h-6 w-6 animate-spin-slow rounded-full border-2 border-white/20 border-t-white/80" />
        <p className="text-[10px] uppercase tracking-[0.26em] text-white/35">{label}</p>
      </div>
    </div>
  );
}

function CreatorGate() {
  return (
    <CreatorSessionProvider>
      <Gate />
    </CreatorSessionProvider>
  );
}

function Gate() {
  const { loading, authenticated, session } = useCreatorSession();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    if (loading) return;
    if (!authenticated) {
      navigate({ to: "/login" });
      return;
    }
    if (session?.status === "needs_activation" && pathname !== "/activate") {
      navigate({ to: "/activate" });
      return;
    }
    if (session?.status === "blocked" && pathname !== "/access") {
      navigate({ to: "/access" });
    }
  }, [loading, authenticated, session, pathname, navigate]);

  if (loading) return <Splash />;
  if (!authenticated) return <Splash label="Redirecting to sign in" />;

  if (pathname === "/activate" || pathname === "/access") {
    return <Outlet />;
  }

  if (session?.status === "needs_activation" || session?.status === "blocked") {
    return <Splash label="Checking your access" />;
  }

  return (
    <CreatorShell>
      <Outlet />
    </CreatorShell>
  );
}