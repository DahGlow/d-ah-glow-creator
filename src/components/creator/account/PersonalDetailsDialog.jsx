import { useEffect, useState } from "react";
import AccountDialog from "@/components/creator/account/AccountDialog";
import FormField, { fieldClass, selectClass } from "@/components/creator/account/FormField";
import { MONTHS, US_STATES } from "@/lib/usStates";

const EMPTY = {
  legal_name: "",
  contact_email: "",
  dob_month: "",
  dob_day: "",
  dob_year: "",
  country: "United States",
  street: "",
  apartment: "",
  city: "",
  state: "",
  postal_code: "",
  ssn: "",
  id_number: "",
};

const YEARS = Array.from({ length: 80 }, (_, index) => String(new Date().getFullYear() - 16 - index));
const DAYS = Array.from({ length: 31 }, (_, index) => String(index + 1));

export default function PersonalDetailsDialog({ open, onOpenChange, account = {}, onSubmit }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      ...EMPTY,
      legal_name: account.legal_name || "",
      contact_email: account.contact_email || "",
      dob_month: account.dob_month || "",
      dob_day: account.dob_day || "",
      dob_year: account.dob_year || "",
      country: account.country || "United States",
      street: account.street || "",
      apartment: account.apartment || "",
      city: account.city || "",
      state: account.state || "",
      postal_code: account.postal_code || "",
      ssn: "",
      id_number: "",
    });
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

    const ssn = form.ssn.replace(/\D/g, "");
    if (ssn && ssn.length !== 9) {
      setError("Enter your 9-digit SSN or ITIN.");
      return;
    }

    setBusy(true);
    setError("");
    const result = await onSubmit({
      legal_name: form.legal_name,
      contact_email: form.contact_email,
      dob_month: form.dob_month,
      dob_day: form.dob_day,
      dob_year: form.dob_year,
      country: form.country,
      street: form.street,
      apartment: form.apartment,
      city: form.city,
      state: form.state,
      postal_code: form.postal_code,
      ...(ssn ? { ssn } : {}),
      ...(form.id_number.trim() ? { id_number: form.id_number.trim() } : {}),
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
      title="Edit personal details"
      description="Use the details that appear on your government records so payouts and tax forms match."
      onSubmit={submit}
      busy={busy}
      error={error}
    >
      <FormField
        label="Your legal name"
        hint="Enter your name the same way it appears in government records (like your passport or tax records)."
      >
        <input value={form.legal_name} onChange={update("legal_name")} className={fieldClass} />
      </FormField>

      <FormField label="Email address">
        <input type="email" value={form.contact_email} onChange={update("contact_email")} className={fieldClass} />
      </FormField>

      <FormField label="Date of birth">
        <div className="grid grid-cols-3 gap-2">
          <select value={form.dob_month} onChange={update("dob_month")} className={selectClass}>
            <option value="">Month</option>
            {MONTHS.map((month, index) => (
              <option key={month} value={String(index + 1)}>
                {month}
              </option>
            ))}
          </select>
          <select value={form.dob_day} onChange={update("dob_day")} className={selectClass}>
            <option value="">Day</option>
            {DAYS.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>
          <select value={form.dob_year} onChange={update("dob_year")} className={selectClass}>
            <option value="">Year</option>
            {YEARS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </FormField>

      <FormField label="Home address">
        <div className="space-y-2">
          <input
            value={form.country}
            onChange={update("country")}
            placeholder="Country"
            className={fieldClass}
          />
          <input
            value={form.street}
            onChange={update("street")}
            placeholder="Street address"
            className={fieldClass}
          />
          <input
            value={form.apartment}
            onChange={update("apartment")}
            placeholder="Apartment, unit, or other"
            className={fieldClass}
          />
          <input value={form.city} onChange={update("city")} placeholder="City" className={fieldClass} />
          <div className="grid grid-cols-2 gap-2">
            <select value={form.state} onChange={update("state")} className={selectClass}>
              <option value="">State</option>
              {US_STATES.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
            <input
              value={form.postal_code}
              onChange={update("postal_code")}
              placeholder="Postal code"
              className={fieldClass}
            />
          </div>
        </div>
      </FormField>

      <FormField
        label="Social Security Number (SSN) or ITIN"
        hint={
          account.ssn_provided
            ? `Provided, ending ${account.ssn_last4}. Enter a new number only to replace it. Only the last four digits are kept.`
            : "We need this to verify your identity and satisfy tax reporting. Only the last four digits are kept."
        }
      >
        <input
          inputMode="numeric"
          maxLength={11}
          value={form.ssn}
          onChange={update("ssn")}
          placeholder={account.ssn_provided ? "••• •• " + account.ssn_last4 : "9 digits"}
          className={fieldClass}
        />
      </FormField>

      <FormField
        label="Personal ID number"
        hint={
          account.id_provided
            ? `Provided, ending ${account.id_last4}.`
            : "Passport, driver's license or state ID number."
        }
      >
        <input value={form.id_number} onChange={update("id_number")} className={fieldClass} />
      </FormField>
    </AccountDialog>
  );
}