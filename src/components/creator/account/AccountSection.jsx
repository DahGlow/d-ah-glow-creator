import { Pencil } from "lucide-react";

export default function AccountSection({ title, action, children }) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[13px] font-semibold text-neutral-900">{title}</h2>
        {action}
      </div>
      <div className="mt-2.5 rounded-2xl border border-neutral-200 bg-white px-4 py-4 sm:px-5">{children}</div>
    </section>
  );
}

export function EditButton({ onClick, label = "Edit" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-1.5 text-[11.5px] font-medium text-neutral-700 transition hover:bg-neutral-50"
    >
      <Pencil className="h-3 w-3" />
      {label}
    </button>
  );
}