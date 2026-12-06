import { useEffect, useState } from "react";
import AccountDialog from "@/components/creator/account/AccountDialog";
import FormField, { fieldClass, selectClass } from "@/components/creator/account/FormField";
import { BUSINESS_TYPES } from "@/lib/usStates";

export default function BusinessTypeDialog({ open, onOpenChange, account = {}, onSubmit }) {
  const [businessType, setBusinessType] = useState("");
  const [location, setLocation] = useState("United States");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setBusinessType(account.business_type_requested || account.business_type || "");
    setLocation(account.business_location || account.country || "United States");
    setBusy(false);
    setError("");
  }, [open, account]);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setError("");
    const result = await onSubmit({ business_type: businessType, business_location: location });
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
      title="Business type"
      description="D'Ah Glow reviews changes to how you are paid before they take effect."
      onSubmit={submit}
      busy={busy}
      error={error}
      submitLabel="Send for approval"
    >
      <FormField label="Business type">
        <select value={businessType} onChange={(event) => setBusinessType(event.target.value)} className={selectClass}>
          <option value="">Choose a business type</option>
          {BUSINESS_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Location" hint="The country where this business is registered.">
        <input value={location} onChange={(event) => setLocation(event.target.value)} className={fieldClass} />
      </FormField>
    </AccountDialog>
  );
}