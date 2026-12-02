import { FileHeart } from "lucide-react";

export default function EcgHistoryEmptyState() {
  return (
    <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-10 text-center space-y-2">
      <FileHeart className="w-9 h-9 text-slate-400 mx-auto" />
      <h3 className="text-sm font-extrabold text-[var(--color-brand-navy)]">
        No ECG Examinations Recorded Yet
      </h3>
    </div>
  );
}
