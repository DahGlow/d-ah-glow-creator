import { useState } from "react";
import { Loader2 } from "lucide-react";
import ApplyField, { FIELD_CLASS } from "@/components/become/ApplyField";
import ChoiceCards from "@/components/become/ChoiceCards";
import PlatformRows from "@/components/become/PlatformRows";

const BRANDS = [
  { value: "women", label: "D'Ah Glow Women's" },
  { value: "men", label: "D'Ah Glow Men's" },
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAYS = Array.from({ length: 31 }, (_, index) => String(index + 1).padStart(2, "0"));
const YEARS = Array.from({ length: 83 }, (_, index) => String(2012 - index));

const INITIAL = {
  first_name: "",
  last_name: "",
  phone: "+1 ",
  tax_resident_us: null,
  posting_from_us: null,
  country: "",
  brands: [],
  instagram: "",
  tiktok: "",
  extra_handles: [],
  posts_elsewhere: null,
  other_links: [],
  birth_month: "",
  birth_day: "",
  birth_year: "",
  terms_accepted: false,
  arbitration_accepted: false,
};

function validate(form) {
  if (!form.first_name.trim() || !form.last_name.trim()) return "Add your first and last name.";
  if (form.phone.replace(/\D/g, "").length < 6) return "Add a phone number we can reach you on.";
  if (typeof form.tax_resident_us !== "boolean") {
    return "Tell us whether you are a United States tax resident.";
  }
  if (form.tax_resident_us === false) {
    if (typeof form.posting_from_us !== "boolean") {
      return "Tell us whether you create content from the United States.";
    }
    if (form.country.trim().length < 2) return "Tell us the country you are based in.";
  }
  if (!form.brands.length) return "Choose the brand you want to represent.";
  if (!form.instagram.trim() && !form.tiktok.trim()) {
    return "Add at least one public Instagram or TikTok handle with 250+ followers.";
  }
  if (typeof form.posts_elsewhere !== "boolean") {
    return "Tell us whether you plan to post anywhere other than the handles above.";
  }
  if (
    form.posts_elsewhere &&
    !form.other_links.some((row) => /^https?:\/\/\S+\.\S+/i.test(String(row.url || "").trim()))
  ) {
    return "Add at least one place where you plan to post your links.";
  }
  if (!form.birth_month || !form.birth_day || !form.birth_year) return "Add your full birthday.";
  if (!form.terms_accepted || !form.arbitration_accepted) {
    return "Please accept both agreements before joining.";
  }
  return null;
}

const SECTION = "text-[15px] font-bold uppercase tracking-[0.06em] text-[#1a202c]";

export default function ApplicationForm({ email, onSubmitted }) {
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError("");
  };

  const toggleBrand = (value) => {
    setForm((current) => ({
      ...current,
      brands: current.brands.includes(value)
        ? current.brands.filter((brand) => brand !== value)
        : [...current.brands, value],
    }));
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    const message = validate(form);
    if (message) {
      setError(message);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/apply/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false) {
        setError(data.message || "We could not send your application. Please try again.");
        setSubmitting(false);
        return;
      }
      onSubmitted?.();
    } catch {
      setError("We could not send your application. Check your connection and try again.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto w-full max-w-2xl px-4 pb-20 pt-10 sm:px-6">
      <h1 className="text-[26px] font-extrabold uppercase leading-tight tracking-[-0.01em] text-[#1a202c] sm:text-[30px]">
        Tell us about yourself
      </h1>
      <p className="mt-2 text-[12.5px] leading-relaxed text-[#718096]">
        Applications are reviewed within 48 hours. Your email is already verified.
      </p>

      <div className="mt-8 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <ApplyField label="First name" required htmlFor="first_name">
            <input
              id="first_name"
              value={form.first_name}
              onChange={(event) => set("first_name", event.target.value)}
              autoComplete="given-name"
              className={FIELD_CLASS}
            />
          </ApplyField>
          <ApplyField label="Last name" required htmlFor="last_name">
            <input
              id="last_name"
              value={form.last_name}
              onChange={(event) => set("last_name", event.target.value)}
              autoComplete="family-name"
              className={FIELD_CLASS}
            />
          </ApplyField>
        </div>

        <ApplyField label="Email address" htmlFor="email">
          <input
            id="email"
            value={email}
            readOnly
            disabled
            className={`${FIELD_CLASS} bg-[#f7fafc] text-[#4a5568]`}
          />
        </ApplyField>

        <ApplyField label="Are you a United States tax resident?" required>
          <ChoiceCards value={form.tax_resident_us} onChange={(value) => set("tax_resident_us", value)} />
        </ApplyField>

        {form.tax_resident_us === false ? (
          <>
            <ApplyField label="Are you creating content or posting from the United States?" required>
              <ChoiceCards
                value={form.posting_from_us}
                onChange={(value) => set("posting_from_us", value)}
              />
            </ApplyField>
            <ApplyField label="What country are you based in?" required htmlFor="country">
              <input
                id="country"
                value={form.country}
                onChange={(event) => set("country", event.target.value)}
                autoComplete="country-name"
                className={FIELD_CLASS}
              />
            </ApplyField>
          </>
        ) : null}

        <ApplyField label="Phone number" required htmlFor="phone">
          <input
            id="phone"
            value={form.phone}
            onChange={(event) => set("phone", event.target.value)}
            inputMode="tel"
            autoComplete="tel"
            placeholder="+1 (201) 555-0123"
            className={FIELD_CLASS}
          />
        </ApplyField>

        <ApplyField label="Which brand do you want to represent?" required>
          <div className="grid grid-cols-2 gap-2.5">
            {BRANDS.map((brand) => {
              const selected = form.brands.includes(brand.value);
              return (
                <button
                  type="button"
                  key={brand.value}
                  onClick={() => toggleBrand(brand.value)}
                  aria-pressed={selected}
                  className={`rounded-xl border px-3.5 py-3.5 text-left text-[13px] font-medium transition ${
                    selected
                      ? "border-[#111] bg-[#f7f7f7] text-[#1a202c]"
                      : "border-[#e2e8f0] bg-white text-[#4a5568] hover:border-[#cbd5e0]"
                  }`}
                >
                  {brand.label}
                </button>
              );
            })}
          </div>
        </ApplyField>
      </div>

      <div className="mt-12 border-t border-[#ececec] pt-9">
        <h2 className={SECTION}>Tell us where you will post</h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#718096]">
          At least 1 public Instagram or TikTok handle with <span className="font-semibold">250+ followers</span> is
          required.
        </p>

        <div className="mt-5 space-y-4">
          <ApplyField label="Instagram" htmlFor="instagram">
            <input
              id="instagram"
              value={form.instagram}
              onChange={(event) => set("instagram", event.target.value)}
              placeholder="@instagramusername"
              spellCheck={false}
              className={FIELD_CLASS}
            />
          </ApplyField>
          <ApplyField label="TikTok" htmlFor="tiktok">
            <input
              id="tiktok"
              value={form.tiktok}
              onChange={(event) => set("tiktok", event.target.value)}
              placeholder="@tiktokusername"
              spellCheck={false}
              className={FIELD_CLASS}
            />
          </ApplyField>

          <PlatformRows
            rows={form.extra_handles}
            onChange={(rows) => set("extra_handles", rows)}
            mode="handle"
          />
        </div>

        <div className="mt-7">
          <ApplyField
            label="Do you plan to post anywhere other than the handles above?"
            required
            hint="You are required to list every website, app or social media page where you intend to post links."
          >
            <ChoiceCards value={form.posts_elsewhere} onChange={(value) => set("posts_elsewhere", value)} />
          </ApplyField>

          {form.posts_elsewhere === true ? (
            <div className="mt-4">
              <PlatformRows
                rows={form.other_links}
                onChange={(rows) => set("other_links", rows)}
                mode="url"
              />
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-12 border-t border-[#ececec] pt-9">
        <h2 className={SECTION}>Your birthday</h2>
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <ApplyField label="Month" required htmlFor="birth_month">
            <select
              id="birth_month"
              value={form.birth_month}
              onChange={(event) => set("birth_month", event.target.value)}
              className={FIELD_CLASS}
            >
              <option value="">MM</option>
              {MONTHS.map((month, index) => (
                <option key={month} value={String(index + 1).padStart(2, "0")}>
                  {month}
                </option>
              ))}
            </select>
          </ApplyField>
          <ApplyField label="Day" required htmlFor="birth_day">
            <select
              id="birth_day"
              value={form.birth_day}
              onChange={(event) => set("birth_day", event.target.value)}
              className={FIELD_CLASS}
            >
              <option value="">DD</option>
              {DAYS.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </ApplyField>
          <ApplyField label="Year" required htmlFor="birth_year">
            <select
              id="birth_year"
              value={form.birth_year}
              onChange={(event) => set("birth_year", event.target.value)}
              className={FIELD_CLASS}
            >
              <option value="">YYYY</option>
              {YEARS.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </ApplyField>
        </div>
      </div>

      <div className="mt-9 space-y-4">
        <label className="flex cursor-pointer items-start gap-3 text-[11.5px] leading-relaxed text-[#718096]">
          <input
            type="checkbox"
            checked={form.terms_accepted}
            onChange={(event) => set("terms_accepted", event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#cbd5e0] accent-[#111111]"
          />
          <span>
            I have read and agree to the D&apos;Ah Glow Ambassador Program Terms and Conditions, including the
            Program Policies, and I acknowledge the Ambassador Program Privacy Notice and the D&apos;Ah Glow Privacy
            Policy.
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 text-[11.5px] leading-relaxed text-[#718096]">
          <input
            type="checkbox"
            checked={form.arbitration_accepted}
            onChange={(event) => set("arbitration_accepted", event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#cbd5e0] accent-[#111111]"
          />
          <span>
            I have read and agree to the Arbitration Agreement. I understand that it requires disputes with
            D&apos;Ah Glow to be resolved by individual arbitration instead of in court, that it waives class,
            collective and representative actions and jury trials.
          </span>
        </label>
      </div>

      {error ? (
        <p className="mt-6 rounded-xl border border-[#fed7d7] bg-[#fff5f5] px-4 py-3 text-[12.5px] leading-relaxed text-[#c53030]">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="mt-7 flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#111111] text-[14px] font-semibold text-white transition hover:bg-black disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending your application
          </>
        ) : (
          "Join"
        )}
      </button>
      <p className="mt-4 text-center text-[11.5px] text-[#a0aec0]">
        We review every application within 48 hours. You can come back to this page to see the decision.
      </p>
    </form>
  );
}