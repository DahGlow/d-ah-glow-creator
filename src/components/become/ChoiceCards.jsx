import { Check } from "lucide-react";

const OPTIONS = [
  { value: true, label: "Yes" },
  { value: false, label: "No" },
];

export default function ChoiceCards({ value, onChange, options = OPTIONS }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            type="button"
            key={String(option.value)}
            onClick={() => onChange(option.value)}
            aria-pressed={selected}
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-3 text-left text-[13px] font-medium transition ${
              selected
                ? "border-[#111] bg-[#f7f7f7] text-[#1a202c]"
                : "border-[#e2e8f0] bg-white text-[#4a5568] hover:border-[#cbd5e0]"
            }`}
          >
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                selected ? "border-[#111] bg-[#111] text-white" : "border-[#cbd5e0]"
              }`}
            >
              {selected ? <Check className="h-2.5 w-2.5" /> : null}
            </span>
            {option.label}
          </button>
        );
      })}
    </div>
  );
}