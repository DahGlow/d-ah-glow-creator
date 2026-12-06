import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Landmark } from "lucide-react";
import { toast } from "sonner";
import AccountRow from "@/components/creator/account/AccountRow";
import AccountSection, { EditButton } from "@/components/creator/account/AccountSection";
import BusinessTypeDialog from "@/components/creator/account/BusinessTypeDialog";
import PayoutDetailsDialog from "@/components/creator/account/PayoutDetailsDialog";
import PersonalDetailsDialog from "@/components/creator/account/PersonalDetailsDialog";
import { creatorAccount, friendlyMessage } from "@/lib/creatorApi";
import { MONTHS } from "@/lib/usStates";

export const Route = createFileRoute("/_authed/manage-account")({
  head: () => ({ meta: [{ title: "Manage account · D'Ah Glow Creator" }] }),
  component: ManageAccountPage,
});

function formatDob(account) {
  const month = MONTHS[Number(account.dob_month) - 1];
  if (!month || !account.dob_day || !account.dob_year) return "";
  return `${month} ${Number(account.dob_day)}, ${account.dob_year}`;
}

function formatAddress(account) {
  const street = [account.street, account.apartment].filter(Boolean).join(", ");
  const city = [account.city, account.state, account.postal_code].filter(Boolean).join(" ");
  return [street, city, account.country].filter(Boolean).join(", ");
}

function ManageAccountPage() {
  const [account, setAccount] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState("");

  useEffect(() => {
    let alive = true;
    creatorAccount.get().then((result) => {
      if (!alive) return;
      if (!result.ok || result.data?.success === false) {
        setError(friendlyMessage(result.data, "We could not load your account details."));
      } else {
        setAccount(result.data.account || {});
      }
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const save = async (patch, message) => {
    const result = await creatorAccount.save(patch);
    if (!result.ok || result.data?.success === false) {
      return { ok: false, message: friendlyMessage(result.data, "We could not save your details.") };
    }
    setAccount(result.data.account || {});
    toast.success(message);
    return { ok: true };
  };

  const otherInfo =
    [account.id_provided ? "ID document" : null, account.ssn_provided ? "SSN" : null]
      .filter(Boolean)
      .join(", ") || "Not provided";

  const pendingBusiness =
    account.business_type_status === "pending" && account.business_type_requested
      ? account.business_type_requested
      : "";

  return (
    <div className="space-y-7">
      <div className="flex items-center gap-3">
        <Link
          to="/profile"
          aria-label="Back to profile"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 transition hover:bg-neutral-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <p className="flex-1 text-center text-[12px] font-semibold uppercase tracking-[0.2em] text-neutral-900">
          Manage account
        </p>
        <span className="w-9" />
      </div>

      {error ? (
        <p className="rounded-xl border border-red-300/20 bg-red-400/8 px-4 py-3 text-[12.5px] text-red-200/85">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="h-[104px] animate-pulse rounded-2xl bg-neutral-100" />
          ))}
        </div>
      ) : (
        <>
          <AccountSection title="Tax forms">
            <p className="text-[13px] font-medium text-neutral-900">1099 tax form</p>
            <div className="mt-2">
              <AccountRow label="Details used" value="Personal tax details" />
              <AccountRow
                label="Delivery method"
                value={
                  account.tax_edelivery
                    ? "E-delivery enabled"
                    : "Contact D'Ah Glow to confirm how you'll receive your tax forms."
                }
                hint={account.tax_edelivery ? "Your 1099 will be available online." : undefined}
              />
            </div>
            {account.tax_edelivery ? null : (
              <button
                type="button"
                onClick={() => save({ tax_edelivery: true }, "E-delivery enabled")}
                className="mt-3 flex h-10 items-center rounded-full bg-neutral-900 px-4 text-[11.5px] font-semibold text-neutral-50"
              >
                Agree to e-delivery
              </button>
            )}
          </AccountSection>

          <AccountSection
            title="Business type"
            action={<EditButton onClick={() => setDialog("business")} />}
          >
            <p className="text-[13px] font-medium text-neutral-900">
              {account.business_type || "Not set"}
            </p>
            {pendingBusiness ? (
              <p className="mt-1.5 inline-flex items-center rounded-full bg-amber-400/12 px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] text-amber-200/90">
                {pendingBusiness} · pending approval
              </p>
            ) : null}
            <div className="mt-2">
              <AccountRow
                label="Location"
                value={account.business_location || account.country || "United States"}
              />
            </div>
          </AccountSection>

          <AccountSection
            title="Personal details"
            action={<EditButton onClick={() => setDialog("personal")} />}
          >
            <p className="text-[13px] font-medium text-neutral-900">{account.legal_name || "Not set"}</p>
            <div className="mt-2">
              <AccountRow label="Date of birth" value={formatDob(account)} />
              <AccountRow label="Address" value={formatAddress(account)} />
              <AccountRow label="Other information provided" value={otherInfo} />
            </div>
          </AccountSection>

          <AccountSection
            title="Payout details"
            action={<EditButton onClick={() => setDialog("payout")} />}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-500">
                <Landmark className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-neutral-900">
                  {account.bank_name || "No bank account yet"}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-neutral-200 px-2 py-0.5 text-[9.5px] uppercase tracking-[0.12em] text-neutral-500">
                    USD
                  </span>
                  <span className="text-[11.5px] text-neutral-500">
                    {account.has_bank
                      ? `•• ${account.routing_last4} •••• ${account.account_last4}`
                      : "Add your routing and account number"}
                  </span>
                </div>
              </div>
            </div>
          </AccountSection>
        </>
      )}

      <PersonalDetailsDialog
        open={dialog === "personal"}
        onOpenChange={(next) => setDialog(next ? "personal" : "")}
        account={account}
        onSubmit={(patch) => save(patch, "Personal details saved")}
      />
      <PayoutDetailsDialog
        open={dialog === "payout"}
        onOpenChange={(next) => setDialog(next ? "payout" : "")}
        account={account}
        onSubmit={(patch) => save(patch, "Payout details saved")}
      />
      <BusinessTypeDialog
        open={dialog === "business"}
        onOpenChange={(next) => setDialog(next ? "business" : "")}
        account={account}
        onSubmit={(patch) => save(patch, "Business type sent for approval")}
      />
    </div>
  );
}