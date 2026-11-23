import { AlertCircle, RotateCcw } from "lucide-react";

export default function ErrorNote({ message, onRetry }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300/20 bg-red-400/8 px-4 py-3">
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300/80" />
        <p className="text-[12.5px] leading-relaxed text-red-200/85">{message}</p>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="glass-btn flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px]"
        >
          <RotateCcw className="h-3 w-3" />
          Retry
        </button>
      ) : null}
    </div>
  );
}