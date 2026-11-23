import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Loader2, ShieldAlert } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import AdminShell from "@/components/admin/AdminShell";
import ApplicationDetail from "@/components/admin/ApplicationDetail";

export const Route = createFileRoute("/admin/applications")({
  ssr: false,
  head: () => ({ meta: [{ title: "Applications · D'Ah Glow Admin" }] }),
  component: AdminApplications,
});

const TABS = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

const STATUS_DOT = {
  pending: "bg-amber-300",
  approved: "bg-emerald-300",
  rejected: "bg-red-300",
};

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return "—";
  }
}

function AdminApplications() {
  const { user, isLoadingAuth, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("pending");
  const [selectedId, setSelectedId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  const isAdmin = user?.role === "admin";

  const load = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await base44.entities.AmbassadorApplication.filter(
        {},
        { sort: "-created_date", limit: 200 }
      );
      const rows = Array.isArray(result) ? result : result?.items || [];
      setItems(rows.filter((row) => row.status && row.status !== "draft"));
    } catch {
      setError("We could not load applications.");
    }
    setLoading(false);
  }, [isAdmin]);

  useEffect(() => {
    if (!isLoadingAuth) load();
  }, [isLoadingAuth, load]);

  const counts = useMemo(
    () => ({
      pending: items.filter((row) => row.status === "pending").length,
      approved: items.filter((row) => row.status === "approved").length,
      rejected: items.filter((row) => row.status === "rejected").length,
    }),
    [items]
  );

  const visible = items.filter((row) => row.status === tab);
  const selected = items.find((row) => row.id === selectedId) || null;

  const decide = async (decision, note, token) => {
    if (!selected || saving) return;
    setSaving(true);
    setActionError("");
    try {
      const response = await fetch("/api/admin/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          decision,
          note,
          ambassador_token: token,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false) {
        setActionError(data.message || "That review action did not go through.");
        setSaving(false);
        return;
      }
      await load();
    } catch {
      setActionError("We could not save that decision. Check your connection and try again.");
    }
    setSaving(false);
  };

  if (isLoadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-white">
        <Loader2 className="h-6 w-6 animate-spin text-white/40" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 text-white">
        <div className="glass w-full max-w-[420px] rounded-3xl p-7 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/8 text-white/60">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <h1 className="mt-4 font-display text-[24px] text-white">Admin sign in required</h1>
          <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">
            Sign in with the Base44 account that owns this app to review applications.
          </p>
          <Link
            to="/admin/sign-in"
            search={{ returnTo: "/admin/applications" }}
            className="gold-btn mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl text-[13px] font-semibold"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 text-white">
        <div className="glass w-full max-w-[420px] rounded-3xl p-7 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/8 text-white/60">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <h1 className="mt-4 font-display text-[24px] text-white">Not an admin</h1>
          <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">
            {user.email} does not have admin access to this app.
          </p>
          <button
            type="button"
            onClick={() => logout()}
            className="glass-btn mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl text-[13px]"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <AdminShell pendingCount={counts.pending} onSignOut={() => logout()}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] leading-tight text-white">Ambassador applications</h1>
          <p className="mt-1 text-[12px] text-white/45">
            Approve an applicant, then paste the token you generate in the store admin.
          </p>
        </div>
        <span className="rounded-full bg-white/8 px-3 py-1.5 text-[11px] text-white/60">
          {items.length} total
        </span>
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setTab(item.key);
              setSelectedId(null);
              setActionError("");
            }}
            className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[12px] transition ${
              tab === item.key ? "bg-white text-black" : "glass-btn text-white/70"
            }`}
          >
            {item.label}
            <span className={tab === item.key ? "text-black/50" : "text-white/35"}>{counts[item.key]}</span>
          </button>
        ))}
      </div>

      {error ? (
        <p className="mt-4 rounded-xl border border-red-300/20 bg-red-400/8 px-3.5 py-2.5 text-[12px] text-red-200/85">
          {error}
        </p>
      ) : null}

      <div className="mt-5 xl:grid xl:grid-cols-[minmax(0,1fr)_420px] xl:items-start xl:gap-6">
        <div className={selected ? "hidden xl:block" : ""}>
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-white/10 py-16">
              <Loader2 className="h-5 w-5 animate-spin text-white/40" />
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/12 px-5 py-14 text-center">
              <p className="text-[13px] text-white/70">No {tab} applications</p>
              <p className="mt-1 text-[11.5px] text-white/35">
                New applications appear here as soon as an applicant sends the form.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {visible.map((application) => (
                <li key={application.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(application.id);
                      setActionError("");
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition ${
                      selectedId === application.id
                        ? "border-[#ebc9a0]/40 bg-white/[0.07]"
                        : "border-white/10 bg-white/[0.035] hover:bg-white/[0.06]"
                    }`}
                  >
                    <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[application.status] || "bg-white/40"}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-white/90">
                        {[application.first_name, application.last_name].filter(Boolean).join(" ") ||
                          application.email}
                      </span>
                      <span className="mt-0.5 block truncate text-[11.5px] text-white/40">
                        {application.email} · {formatDate(application.submitted_at)}
                      </span>
                    </span>
                    <span className="hidden shrink-0 text-[11px] text-white/35 sm:block">
                      {(application.instagram || application.tiktok || "—").slice(0, 18)}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-white/25" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={selected ? "" : "hidden xl:block"}>
          {selected ? (
            <ApplicationDetail
              key={selected.id}
              application={selected}
              saving={saving}
              error={actionError}
              onBack={() => {
                setSelectedId(null);
                setActionError("");
              }}
              onDecide={decide}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-white/12 px-5 py-14 text-center">
              <p className="text-[12.5px] text-white/45">Select an application to review it.</p>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}