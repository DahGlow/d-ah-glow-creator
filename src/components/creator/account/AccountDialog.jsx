import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function AccountDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSubmit,
  busy,
  error,
  submitLabel = "Save changes",
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => (busy ? null : onOpenChange(next))}>
      <DialogContent className="max-w-[520px] border-0 bg-transparent p-0 shadow-none">
        <form
          onSubmit={onSubmit}
          className="glass no-scrollbar max-h-[86vh] overflow-y-auto rounded-[26px] p-6 sm:p-7"
        >
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-[22px] font-normal leading-tight text-white">
              {title}
            </DialogTitle>
            {description ? (
              <DialogDescription className="text-[12px] leading-relaxed text-white/50">
                {description}
              </DialogDescription>
            ) : null}
          </DialogHeader>

          <div className="mt-5 space-y-4">{children}</div>

          {error ? <p className="mt-4 text-[12.5px] leading-relaxed text-red-300/90">{error}</p> : null}

          <button
            type="submit"
            disabled={busy}
            className="solid-btn mt-5 h-[48px] w-full rounded-2xl text-[13px] font-semibold disabled:opacity-60"
          >
            {busy ? "Saving…" : submitLabel}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}