import { Columns2 } from "lucide-react";

interface EcgHistoryHeaderProps {
  totalCount: number;
  compareMode: boolean;
  onToggleCompareMode: () => void;
}

export default function EcgHistoryHeader({
  totalCount,
  compareMode,
  onToggleCompareMode,
}: EcgHistoryHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-extrabold text-[var(--color-brand-navy)]">
          12-Lead ECG Studies & Signed Reports History
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Multiple studies & reports history • Approve drafts, compare serial
          ECGs, or print comparative reports
        </p>
      </div>

      <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto flex-nowrap">
        {totalCount >= 2 && (
          <button
            type="button"
            onClick={onToggleCompareMode}
            className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
              compareMode
                ? "btn-landing-gradient text-white"
                : "bg-[var(--color-brand-tint)] text-[var(--color-brand-navy)] hover:bg-sky-100"
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            {compareMode
              ? "Hide ECG Comparison"
              : `Compare Serial ECGs (${totalCount})`}
          </button>
        )}
        <span className="px-2.5 sm:px-3 py-1 rounded-full bg-[var(--color-brand-tint)] text-[11px] sm:text-xs font-extrabold text-[var(--color-brand-navy)] whitespace-nowrap shrink-0">
          {totalCount} Report(s)
        </span>
      </div>
    </div>
  );
}
