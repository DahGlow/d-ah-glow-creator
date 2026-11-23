import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ambassador, friendlyMessage } from "@/lib/creatorApi";

/**
 * Edits one or more profile fields and saves them through the ambassador API.
 * Mounted only while a field is being edited, so the form starts from the
 * current values every time.
 */
export default function ProfileFieldDialog({ title, description, fields, onClose, onSaved }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((field) => [field.name, field.value || ""]))
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");

    const payload = {};
    for (const field of fields) payload[field.name] = String(values[field.name] || "").trim();

    const response = await ambassador.action("update_profile", payload);
    setSaving(false);

    if (!response.ok || response.data?.success === false) {
      setError(friendlyMessage(response.data));
      return;
    }

    toast.success("Profile updated");
    onClose();
    onSaved?.();
  };

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : null)}>
      <DialogContent className="max-w-md rounded-2xl border-white/12 bg-[#0b0b10]/95 text-white backdrop-blur-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-[21px] text-white">{title}</DialogTitle>
          {description ? (
            <DialogDescription className="text-[12px] leading-relaxed text-white/45">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>

        <form onSubmit={save} className="space-y-3">
          {fields.map((field) => (
            <label key={field.name} className="block">
              <span className="label-xs">{field.label}</span>
              <input
                value={values[field.name]}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, [field.name]: event.target.value }))
                }
                type={field.type || "text"}
                placeholder={field.placeholder || ""}
                className="glass-field mt-1.5 h-11 w-full rounded-xl px-3.5 text-[13px]"
              />
            </label>
          ))}

          {error ? <p className="text-[11.5px] leading-relaxed text-red-300/90">{error}</p> : null}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="glass-btn h-10 flex-1 rounded-xl text-[12px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="gold-btn h-10 flex-1 rounded-xl text-[12px] font-semibold"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}