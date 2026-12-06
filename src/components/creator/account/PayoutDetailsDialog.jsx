import { useEffect, useState } from "react";
import AccountDialog from "@/components/creator/account/AccountDialog";
import FormField, { fieldClass } from "@/components/creator/account/FormField";

const EMPTY = { bank_name: "", routing_number: "", account_number: "" };

export default function PayoutDetailsDialog({ open, onOpenChange, account = {}, onSubmit }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({ ...EMPTY, bank_name: account.bank_name || "" });
    setBusy(false);
    setError("");
  }, [open, account]);

  const update = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;

    const routing = form.routing_number.replace(/\D/g, "");
    const number = form.account_number.replace(/\D/g, "");

    if (routing && routing.length !== 9) {
      setError("The routing number must be 9 digits.");
      return;
    }
    if (number && (number.length < 4 || number.length > 17)) {
      setError("The account number must be between 4 and 17 digits.");
      return;
    }

    setBusy(true);
    setError("");
    const result = await onSubmit({
      bank_name: form.bank_name,
      ...(routing ? { routing_number: routing } : {}),
      ...(number ? { account_number: number } : {}),
    });
    setBusy(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }
    onOpenChange(false);
  };

  return (
    <AccountDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Edit payout details"
      description="Where D'Ah Glow sends your commission. Your full numbers stay on our server and are never shown again."
      onSubmit={submit}
      busy={busy}
      error={error}
    >
      <FormField label="Bank name">
        <input
          value={form.bank_name}
          onChange={update("bank_name")}
          placeholder="Your bank"
          className={fieldClass}
        />
      </FormField>

      <FormField
        label="Routing number"
        hint={
          account.routing_last4
            ? `Saved, ending ${account.routing_last4}. Enter it again only to replace it.`
            : "9 digits, printed at the bottom left of a check."
        }
      >
        <input
          inputMode="numeric"
          maxLength={9}
          value={form.routing_number}
          onChange={update("routing_number")}
          placeholder={account.routing_last4 ? `••• •• ${account.routing_last4}` : "9 digits"}
          className={fieldClass}
        />
      </FormField>

      <FormField
        label="Account number"
        hint={
          account.account_last4
            ? `Saved, ending ${account.account_last4}. Enter it again only to replace it.`
            : "Your checking or savings account number."
        }
      >
        <input
          inputMode="numeric"
          maxLength={17}
          value={form.account_number}
          onChange={update("account_number")}
          placeholder={account.account_last4 ? `•••• ${account.account_last4}` : "Account number"}
          className={fieldClass}
        />
      </FormField>
    </AccountDialog>
  );
}