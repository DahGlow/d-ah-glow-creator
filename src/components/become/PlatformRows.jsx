import { Plus, Trash2 } from "lucide-react";
import { FIELD_CLASS } from "@/components/become/ApplyField";

const PLATFORMS = [
  "Instagram",
  "TikTok",
  "YouTube",
  "X",
  "Facebook",
  "Pinterest",
  "Snapchat",
  "Website",
  "Other",
];

export default function PlatformRows({ rows = [], onChange, mode = "handle" }) {
  const field = mode === "handle" ? "handle" : "url";

  const update = (index, patch) =>
    onChange(rows.map((row, position) => (position === index ? { ...row, ...patch } : row)));

  const add = () =>
    onChange([...rows, { platform: mode === "handle" ? "YouTube" : "Instagram", [field]: "" }]);

  const remove = (index) => onChange(rows.filter((_, position) => position !== index));

  return (
    <div className="space-y-2.5">
      {rows.map((row, index) => (
        <div key={`${field}-${index}`} className="flex items-center gap-2">
          <select
            value={row.platform || PLATFORMS[0]}
            onChange={(event) => update(index, { platform: event.target.value })}
            aria-label="Platform"
            className="h-12 w-[112px] shrink-0 rounded-xl border border-[#e2e8f0] bg-white px-2 text-[12.5px] text-[#1a202c] outline-none transition focus:border-[#111] sm:w-[130px]"
          >
            {PLATFORMS.map((platform) => (
              <option key={platform} value={platform}>
                {platform}
              </option>
            ))}
          </select>
          <input
            value={row[field] || ""}
            onChange={(event) => update(index, { [field]: event.target.value })}
            placeholder={mode === "handle" ? "@ username" : "https://"}
            spellCheck={false}
            className={`${FIELD_CLASS} min-w-0 flex-1`}
          />
          <button
            type="button"
            onClick={() => remove(index)}
            aria-label="Remove"
            className="flex h-12 w-11 shrink-0 items-center justify-center rounded-xl border border-[#e2e8f0] text-[#718096] transition hover:border-[#e53e3e] hover:text-[#e53e3e]"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#e2e8f0] px-4 py-2 text-[12.5px] font-medium text-[#1a202c] transition hover:bg-[#f7f7f7]"
      >
        <Plus className="h-3.5 w-3.5" />
        {mode === "handle" ? "Add More Handles" : "Add another"}
      </button>
    </div>
  );
}