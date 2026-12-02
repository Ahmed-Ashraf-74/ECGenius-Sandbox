import type { EcgMeasurements } from "../../../types/ecg.types";

interface ComparisonMetricsTableProps {
  measurementsA?: EcgMeasurements | null;
  measurementsB?: EcgMeasurements | null;
}

export default function ComparisonMetricsTable({
  measurementsA,
  measurementsB,
}: ComparisonMetricsTableProps) {
  const metrics = [
    {
      label: "Heart Rate (HR)",
      valA: measurementsA?.heartRateBpm,
      valB: measurementsB?.heartRateBpm,
      unit: "bpm",
    },
    {
      label: "PR Interval",
      valA: measurementsA?.prIntervalMs,
      valB: measurementsB?.prIntervalMs,
      unit: "ms",
    },
    {
      label: "QRS Duration",
      valA: measurementsA?.qrsDurationMs,
      valB: measurementsB?.qrsDurationMs,
      unit: "ms",
    },
    {
      label: "Corrected QTc",
      valA: measurementsA?.qtcMs,
      valB: measurementsB?.qtcMs,
      unit: "ms",
    },
  ];

  return (
    <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-xs">
      {metrics.map((metric) => {
        const hasBoth = metric.valB != null && metric.valA != null;
        const diff = hasBoth ? metric.valB! - metric.valA! : 0;

        return (
          <div
            key={metric.label}
            className="rounded-2xl bg-white border border-sky-100 p-3.5 space-y-1"
          >
            <span className="text-[11px] font-bold text-slate-400">
              {metric.label}
            </span>
            <div className="flex items-baseline justify-between gap-1">
              <span className="font-extrabold text-[var(--color-brand-navy)]">
                {metric.valA ?? "N/A"} → {metric.valB ?? "N/A"} {metric.unit}
              </span>
              {hasBoth && (
                <span
                  className={`text-[11px] font-extrabold ${
                    diff === 0
                      ? "text-slate-400"
                      : diff > 0
                        ? "text-[var(--color-brand-pulse)]"
                        : "text-emerald-600"
                  }`}
                >
                  {diff > 0 ? `+${diff}` : diff} {metric.unit}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
