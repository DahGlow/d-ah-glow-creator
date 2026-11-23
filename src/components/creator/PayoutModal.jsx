import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ambassador, friendlyMessage } from "@/lib/creatorApi";
import { money } from "@/lib/format";

const METHODS = ["PayPal", "Bank transfer"];

export default function PayoutModal({ open, onOpenChange, available = 0, minPayout = 0, onSubmitted }) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("PayPal");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAmount(available > 0 ? String(available) : "");
    setMethod("PayPal");
    setNotes("");
    setError("");
    setBusy(false);
    setDone(false);
  }, [open, available]);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter the amount you would like to withdraw.");
      return;
    }
    if (minPayout && value < minPayout) {
      setError(`The minimum payout is ${money(minPayout)}.`);
      return;
    }
    if (available && value > available) {
      setError(`You can withdraw up to ${money(available)} right now.`);
      return;
    }

    setBusy(true);
    setError("");
    const response = await ambassador.action("request_payout", {
      amount: value,
      method,
      notes: notes.trim(),
    });
    const data = response.data || {};

    if (!response.ok || data.success === false) {
      setError(friendlyMessage(data));
      setBusy(false);
      return;
    }

    setBusy(false);
    setDone(true);
    onSubmitted?.(data);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (busy ? null : onOpenChange(next))}>
      <DialogContent className="max-w-[480px] border-0 bg-transparent p-0 shadow-none">
        <div className="glass max-h-[88vh] overflow-y-auto rounded-[28px] p-6 sm:p-7">
          {done ? (
            <div className="py-3 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-400/12 text-emerald-300">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <DialogTitle className="mt-5 font-display text-[24px] font-normal text-white">
                Payout requested
              </DialogTitle>
              <DialogDescription className="mt-2 text-[12.5px] leading-relaxed text-white/50">
                Your request was sent to D&apos;Ah Glow. It is marked paid only after the transfer
                actually happens.
              </DialogDescription>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="glass-btn mt-6 h-[48px] w-full rounded-2xl text-[13px]"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <DialogHeader className="text-left">
                <DialogTitle className="font-display text-[26px] font-normal leading-tight text-white">
                  Request a payout
                </DialogTitle>
                <DialogDescription className="text-[12.5px] leading-relaxed text-white/50">
                  {money(available)} available
                  {minPayout ? ` · minimum ${money(minPayout)}` : ""}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-5">
                <label htmlFor="payout-amount" className="label-xs block">
                  Amount (USD)
                </label>
                <input
                  id="payout-amount"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={amount}
                  onChange={(event) => {
                    setAmount(event.target.value);
                    setError("");
                  }}
                  className="glass-field mt-2 h-[50px] w-full rounded-2xl px-4 text-[15px]"
                />
              </div>

              <div className="mt-4">
                <p className="label-xs">Payout method</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {METHODS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setMethod(option)}
                      className={`rounded-2xl border px-3 py-3 text-[12.5px] transition ${
                        method === option
                          ? "border-[#ebc9a0]/45 bg-[#ebc9a0]/12 text-white"
                          : "border-white/12 bg-white/[0.04] text-white/55 hover:bg-white/[0.07]"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="payout-notes" className="label-xs block">
                  Notes (optional)
                </label>
                <textarea
                  id="payout-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows={2}
                  placeholder="Anything your manager should know"
                  className="glass-field mt-2 w-full rounded-2xl px-4 py-3 text-[13px]"
                />
              </div>

              {error ? (
                <p className="mt-3 text-[12.5px] leading-relaxed text-red-300/90">{error}</p>
              ) : (
                <p className="mt-3 text-[11.5px] leading-relaxed text-white/35">
                  One request at a time. Submitting does not transfer money immediately.
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="solid-btn mt-5 flex h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-[13.5px] font-semibold"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin-slow" />
                    Sending your request
                  </>
                ) : (
                  "Submit payout request"
                )}
              </button>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}