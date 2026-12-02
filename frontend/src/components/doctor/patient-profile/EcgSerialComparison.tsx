import { Printer } from "lucide-react";
import { formatClinicalDate } from "../../../utils/dateFormatters";
import ComparisonMetricsTable from "./ComparisonMetricsTable";
import type { ExaminationDto } from "../../../types/ecg.types";

interface EcgSerialComparisonProps {
  examinations: ExaminationDto[];
  leftCompareExam: ExaminationDto;
  rightCompareExam: ExaminationDto;
  onChangeCompareLeft: (id: string) => void;
  onChangeCompareRight: (id: string) => void;
  onPrintComparison: () => void;
}

export default function EcgSerialComparison({
  examinations,
  leftCompareExam,
  rightCompareExam,
  onChangeCompareLeft,
  onChangeCompareRight,
  onPrintComparison,
}: EcgSerialComparisonProps) {
  return (
    <div className="rounded-2xl sm:rounded-3xl bg-[var(--color-surface)] border border-sky-200 p-3.5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-sky-200/70">
        <div>
          <h3 className="text-sm sm:text-base font-extrabold text-[var(--color-brand-navy)]">
            Detailed Comparative Report & Serial ECG Audit
          </h3>
          <p className="text-xs text-slate-500">
            Side-by-side comparison of diagnostic findings, intervals, flagged
            leads, and physician notes
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 text-xs w-full sm:w-auto">
          <select
            value={leftCompareExam.examinationId}
            onChange={(e) => onChangeCompareLeft(e.target.value)}
            className="w-full sm:w-auto max-w-full px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-full bg-white border border-sky-200 font-bold text-[var(--color-brand-navy)]"
          >
            {examinations.map((ex) => (
              <option key={ex.examinationId} value={ex.examinationId}>
                Report A: {ex.report?.reportTitle || ex.examinationId} (
                {formatClinicalDate(ex.performedAt)})
              </option>
            ))}
          </select>

          <span className="font-extrabold text-[var(--color-brand-blue)] text-center sm:text-left">
            VS
          </span>

          <select
            value={rightCompareExam.examinationId}
            onChange={(e) => onChangeCompareRight(e.target.value)}
            className="w-full sm:w-auto max-w-full px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-full bg-white border border-sky-200 font-bold text-[var(--color-brand-navy)]"
          >
            {examinations.map((ex) => (
              <option key={ex.examinationId} value={ex.examinationId}>
                Report B: {ex.report?.reportTitle || ex.examinationId} (
                {formatClinicalDate(ex.performedAt)})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onPrintComparison}
            className="btn-landing-gradient px-4 py-2 sm:py-1.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Comparison PDF
          </button>
        </div>
      </div>

      {leftCompareExam.aiAnalysis && rightCompareExam.aiAnalysis && (
        <ComparisonMetricsTable
          measurementsA={leftCompareExam.aiAnalysis.measurements}
          measurementsB={rightCompareExam.aiAnalysis.measurements}
        />
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {[
          { label: "Report A", study: leftCompareExam },
          { label: "Report B", study: rightCompareExam },
        ].map(({ label, study }) => {
          const topLeads = study.aiAnalysis?.xaiLeadWeights
            ? Object.entries(study.aiAnalysis.xaiLeadWeights)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
            : [];

          return (
            <div
              key={`${label}-${study.examinationId}`}
              className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-3 text-xs shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--color-brand-blue)]">
                    {label} • {study.examinationId.toUpperCase()}
                  </span>
                  <h4 className="text-sm font-extrabold text-[var(--color-brand-navy)]">
                    {study.report?.reportTitle || "12-Lead ECG Clinical Report"}
                  </h4>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    study.riskLevel === "Critical"
                      ? "bg-rose-50 text-[var(--color-brand-pulse)]"
                      : study.riskLevel === "Moderate"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {study.riskLevel}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500">
                <span>
                  Date:{" "}
                  <strong className="text-slate-700">
                    {new Date(study.performedAt).toLocaleString()}
                  </strong>
                </span>
                <span>
                  Status:{" "}
                  <strong className="text-[var(--color-brand-navy)]">
                    {study.report?.status === "Finalized"
                      ? "Signed & Approved"
                      : "Draft"}
                  </strong>
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[var(--color-brand-tint)]/70 space-y-1">
                <span className="font-bold text-[var(--color-brand-navy)]">
                  AI Diagnostic Classification (
                  {study.aiAnalysis?.confidenceScore ?? 95}%):
                </span>
                <p className="text-slate-800 font-semibold">
                  {study.aiAnalysis?.predictedResult}
                </p>
              </div>

              {topLeads.length > 0 && (
                <div className="space-y-1">
                  <span className="font-bold text-slate-500">
                    Top XAI Flagged Leads:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {topLeads.map(([lead, score]) => (
                      <span
                        key={lead}
                        className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[var(--color-brand-pulse)] font-bold text-[11px]"
                      >
                        Lead {lead}: {Math.round(score * 100)}%
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <span className="font-bold text-slate-500">
                  Written Report Findings:
                </span>
                <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl">
                  {study.report?.reportContent ||
                    study.aiAnalysis?.clinicalRationale}
                </p>
              </div>

              {study.report?.doctorNotes && (
                <div className="space-y-1">
                  <span className="font-bold text-slate-500">
                    Physician Notes:
                  </span>
                  <p className="text-[var(--color-brand-navy)] font-medium bg-sky-50/70 p-2.5 rounded-xl">
                    {study.report.doctorNotes}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
