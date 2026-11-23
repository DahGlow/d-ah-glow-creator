import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import CreatorNav from "@/components/become/CreatorNav";
import StatusCard from "@/components/become/StatusCard";

export const Route = createFileRoute("/become-ambassador/status")({
  ssr: false,
  head: () => ({ meta: [{ title: "Your application · D'Ah Glow Creators" }] }),
  component: StatusPage,
});

function StatusPage() {
  const [state, setState] = useState({ loading: true, data: null });

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/apply/status");
      const data = await response.json().catch(() => ({}));
      setState({ loading: false, data });
    } catch {
      setState({ loading: false, data: null });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="min-h-screen bg-white text-[#1a202c]">
      <CreatorNav backTo="/become-ambassador" showJoin={false} />
      <div className="mx-auto w-full max-w-[520px] px-4 pb-20 pt-14 sm:px-6">
        <StatusCard loading={state.loading} data={state.data} onRefresh={load} />
      </div>
    </div>
  );
}