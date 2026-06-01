import { Loader2, AlertCircle, RefreshCw } from "lucide-react";

export function LoadingState({ message = "Loading…" }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-slate-400">
      <Loader2 size={32} className="animate-spin text-blue-500" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

export function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 text-slate-500">
      <span className="rounded-2xl bg-red-50 p-4 text-red-500">
        <AlertCircle size={28} />
      </span>
      <p className="text-sm font-semibold text-slate-700">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message = "No data found.", icon }) {
  return (
    <div className="flex min-h-[20vh] flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-slate-200 bg-white py-12 text-slate-400">
      {icon && <span className="text-slate-300">{icon}</span>}
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}
