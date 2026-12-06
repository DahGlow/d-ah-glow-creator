import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronUp, Scale } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { LEGAL_GROUPS } from "@/lib/legal";

export default function LegalMenu({ onNavigate }) {
  const [open, setOpen] = useState(false);

  const close = () => {
    setOpen(false);
    onNavigate?.();
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-[12.5px] font-medium text-neutral-500 transition hover:bg-neutral-50 hover:text-neutral-900"
        >
          <span className="flex items-center gap-2.5">
            <Scale className="h-4 w-4 text-neutral-400" />
            Legal &amp; Policies
          </span>
          <ChevronUp className="h-3.5 w-3.5 text-neutral-400" />
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        side="top"
        sideOffset={10}
        className="w-[310px] rounded-2xl border border-neutral-200 bg-white p-4 text-neutral-900 shadow-xl"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
          Legal &amp; Policies
        </p>

        <div className="mt-3 space-y-4">
          {LEGAL_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                {group.label}
              </p>
              <div className="mt-1.5 space-y-0.5">
                {group.links.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={close}
                    className="block rounded-lg px-2 py-1.5 text-[12.5px] text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-900"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <Link
          to="/legal/privacy-notice"
          onClick={close}
          className="mt-4 block border-t border-neutral-100 pt-3 text-[12px] font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4"
        >
          Your Privacy Choices
        </Link>
      </PopoverContent>
    </Popover>
  );
}