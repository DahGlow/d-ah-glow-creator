import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import CreatorNav from "@/components/become/CreatorNav";
import ApplicationForm from "@/components/become/ApplicationForm";

export const Route = createFileRoute("/become-ambassador/apply_/form")({
  ssr: false,
  head: () => ({ meta: [{ title: "Your application · D'Ah Glow Creators" }] }),
  component: ApplicationPage,
});

function ApplicationPage() {
  const navigate = useNavigate();
  const [state, setState] = useState({ loading: true, email: "" });

  useEffect(() => {
    let active = true;
    fetch("/api/apply/status")
      .then((response) => response.json())
      .then((data) => {
        if (!active) return;
        if (!data?.has_application) {
          navigate({ to: "/become-ambassador/apply" });
          return;
        }
        if (data.status && data.status !== "draft") {
          navigate({ to: "/become-ambassador/status" });
          return;
        }
        setState({ loading: false, email: data.email || "" });
      })
      .catch(() => {
        if (active) navigate({ to: "/become-ambassador/apply" });
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <div className="min-h-screen bg-white text-[#1a202c]">
      <CreatorNav backTo="/become-ambassador/apply" showJoin={false} />
      {state.loading ? (
        <div className="flex min-h-[50vh] items-center justify-center">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#e2e8f0] border-t-[#111]" />
        </div>
      ) : (
        <ApplicationForm
          email={state.email}
          onSubmitted={() => navigate({ to: "/become-ambassador/status" })}
        />
      )}
    </div>
  );
}