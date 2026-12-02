import type { EcgLeadName } from "../types/ecg.types";

const LEAD_GAIN_FACTORS: Record<EcgLeadName, number> = {
  I: 1.0,
  II: 1.25,
  III: 0.85,
  aVR: -0.9,
  aVL: 0.75,
  aVF: 1.05,
  V1: -0.95,
  V2: 1.15,
  V3: 1.3,
  V4: 1.35,
  V5: 1.2,
  V6: 1.0,
};

/**
 * Generates deterministic 12-lead ECG SVG polyline coordinates with adjustable gain scale (mm/mV)
 * and optional pathological ST-segment / T-wave morphology.
 */
export function buildEcgLeadPath(
  lead: EcgLeadName,
  isAbnormal = false,
  gainScale = 1,
  width = 220,
  height = 56,
): string {
  const baseline = height / 2;
  const factor = (LEAD_GAIN_FACTORS[lead] ?? 1) * gainScale;
  const points: string[] = [];
  const step = 2;

  for (let x = 0; x <= width; x += step) {
    const phase = (x % 72) / 72;
    let dy = 0;

    if (phase > 0.12 && phase < 0.22) {
      // P-wave
      dy = -4 * Math.sin(((phase - 0.12) / 0.1) * Math.PI);
    } else if (phase >= 0.28 && phase < 0.32) {
      // Q-wave
      dy = 3.5 * Math.sin(((phase - 0.28) / 0.04) * Math.PI);
    } else if (phase >= 0.32 && phase < 0.38) {
      // R-wave peak
      dy = -20 * Math.sin(((phase - 0.32) / 0.06) * Math.PI);
    } else if (phase >= 0.38 && phase < 0.43) {
      // S-wave trough
      dy = 6.5 * Math.sin(((phase - 0.38) / 0.05) * Math.PI);
    } else if (phase >= 0.43 && phase < 0.56 && isAbnormal) {
      // ST elevation/depression for abnormal studies
      dy = lead.startsWith("V") ? -4.5 : 2.5;
    } else if (phase >= 0.56 && phase < 0.72) {
      // T-wave (inverted in abnormal precordial leads)
      const tAmp = isAbnormal && (lead === "V2" || lead === "V3" || lead === "V4") ? 6 : -6;
      dy = tAmp * Math.sin(((phase - 0.56) / 0.16) * Math.PI);
    }

    const y = Math.max(4, Math.min(height - 4, baseline + dy * factor));
    points.push(`${x === 0 ? "M" : "L"}${x} ${y.toFixed(1)}`);
  }

  return points.join(" ");
}
