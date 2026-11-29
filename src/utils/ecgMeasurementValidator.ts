/**
 * Clinical ECG measurement formatter & validator.
 * Enforces strict clinical safety: missing, null, undefined, or non-finite values
 * are NEVER coerced to 0; they always render as "Not Available" (or "N/A").
 */
export function formatClinicalMetric(
  value: number | null | undefined,
  unit?: string,
  fallback: "Not Available" | "N/A" = "Not Available",
): string {
  if (value === null || value === undefined || typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }
  return unit ? `${value} ${unit}` : String(value);
}

export function isValidMeasurement(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export interface NormalizedEcgMetrics {
  heartRateBpm: string;
  prIntervalMs: string;
  qrsDurationMs: string;
  qtIntervalMs: string;
  qtcIntervalMs: string;
  stDeviationMm: string;
}

export function normalizeEcgMeasurements(raw?: {
  heartRateBpm?: number | null;
  prIntervalMs?: number | null;
  qrsDurationMs?: number | null;
  qtIntervalMs?: number | null;
  qtcIntervalMs?: number | null;
  qtcMs?: number | null;
  stDeviationMm?: number | null;
} | null): NormalizedEcgMetrics {
  return {
    heartRateBpm: formatClinicalMetric(raw?.heartRateBpm, "bpm"),
    prIntervalMs: formatClinicalMetric(raw?.prIntervalMs, "ms"),
    qrsDurationMs: formatClinicalMetric(raw?.qrsDurationMs, "ms"),
    qtIntervalMs: formatClinicalMetric(raw?.qtIntervalMs, "ms"),
    qtcIntervalMs: formatClinicalMetric(raw?.qtcIntervalMs ?? raw?.qtcMs, "ms"),
    stDeviationMm: formatClinicalMetric(raw?.stDeviationMm, "mm"),
  };
}
