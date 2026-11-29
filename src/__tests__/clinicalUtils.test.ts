import { describe, it, expect } from "vitest";
import {
  formatClinicalMetric,
  isValidMeasurement,
  normalizeEcgMeasurements,
} from "../utils/ecgMeasurementValidator";
import { buildEcgLeadPath } from "../utils/ecgWaveformEngine";
import { formatClinicalDate, formatRelativeTime } from "../utils/dateFormatters";

describe("Clinical Safety: ecgMeasurementValidator", () => {
  it("never coerces null, undefined, or NaN into 0", () => {
    expect(formatClinicalMetric(null, "bpm")).toBe("Not Available");
    expect(formatClinicalMetric(undefined, "ms")).toBe("Not Available");
    expect(formatClinicalMetric(Number.NaN, "ms", "N/A")).toBe("N/A");
    expect(isValidMeasurement(null)).toBe(false);
    expect(isValidMeasurement(0)).toBe(false);
    expect(isValidMeasurement(74)).toBe(true);
  });

  it("normalizes partial ECG metrics safely with units", () => {
    const normalized = normalizeEcgMeasurements({
      heartRateBpm: 78,
      prIntervalMs: null,
      qrsDurationMs: 94,
      qtcMs: 416,
    });
    expect(normalized.heartRateBpm).toBe("78 bpm");
    expect(normalized.prIntervalMs).toBe("Not Available");
    expect(normalized.qrsDurationMs).toBe("94 ms");
    expect(normalized.qtcIntervalMs).toBe("416 ms");
    expect(normalized.stDeviationMm).toBe("Not Available");
  });
});

describe("ECG Waveform Engine & Date Formatters", () => {
  it("generates deterministic SVG paths for 12-lead ECG", () => {
    const normalII = buildEcgLeadPath("II", false, 1);
    const abnormalV3 = buildEcgLeadPath("V3", true, 1.5);
    expect(normalII.startsWith("M0 ")).toBe(true);
    expect(abnormalV3.startsWith("M0 ")).toBe(true);
    expect(normalII).not.toBe(abnormalV3);
  });

  it("formats dates safely without throwing on invalid input", () => {
    expect(formatClinicalDate(null)).toBe("Not Available");
    expect(formatClinicalDate("invalid-date")).toBe("Not Available");
    expect(formatClinicalDate("2026-11-28T10:00:00.000Z")).toContain("2026");
    expect(formatRelativeTime(new Date().toISOString())).toBe("Just now");
  });
});
