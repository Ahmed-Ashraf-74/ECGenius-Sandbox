import { Link } from "react-router-dom";
import {
  Activity,
  Calendar,
  FileHeart,
  FileText,
  Columns2,
  ShieldCheck,
  Printer,
} from "lucide-react";
import { formatClinicalMetric } from "../../../utils/ecgMeasurementValidator";
import { formatClinicalDate } from "../../../utils/dateFormatters";
import type { ExaminationDto } from "../../../types/ecg.types";

interface PatientEcgHistorySectionProps {
  examinations: ExaminationDto[];
  compareMode: boolean;
  onToggleCompareMode: () => void;
  onChangeCompareLeft: (id: string) => void;
  onChangeCompareRight: (id: string) => void;
  leftCompareExam: ExaminationDto | undefined;
  rightCompareExam: ExaminationDto | undefined;
  onPrintComparison: () => void;
  activeReportExamId?: string;
  onOpenReport: (examId: string) => void;
  onApproveDraft: (examId: string) => void;
  isApprovingDraft: boolean;
}

export default function PatientEcgHistorySection({
  examinations,
  compareMode,
  onToggleCompareMode,
  onChangeCompareLeft,
  onChangeCompareRight,
  leftCompareExam,
  rightCompareExam,
  onPrintComparison,
  activeReportExamId,
  onOpenReport,
  onApproveDraft,
  isApprovingDraft,
}: PatientEcgHistorySectionProps) {
  return (
      <div className="rounded-2xl sm:rounded-[2rem] bg-white border border-slate-200/80 p-4 sm:p-8 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[var(--color-brand-navy)]">
              12-Lead ECG Studies & Signed Reports History
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Multiple studies & reports history • Approve drafts, compare
              serial ECGs, or print comparative reports
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto flex-nowrap">
            {examinations.length >= 2 && (
              <button
                type="button"
                onClick={() => onToggleCompareMode()}
                className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                  compareMode
                    ? "btn-landing-gradient text-white"
                    : "bg-[var(--color-brand-tint)] text-[var(--color-brand-navy)] hover:bg-sky-100"
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                {compareMode
                  ? "Hide ECG Comparison"
                  : `Compare Serial ECGs (${examinations.length})`}
              </button>
            )}
            <span className="px-2.5 sm:px-3 py-1 rounded-full bg-[var(--color-brand-tint)] text-[11px] sm:text-xs font-extrabold text-[var(--color-brand-navy)] whitespace-nowrap shrink-0">
              {examinations.length} Report(s)
            </span>
          </div>
        </div>

        {/* Detailed Multi-Report & Serial 12-Lead ECG Comparison + Print Button */}
        {compareMode &&
          examinations.length >= 2 &&
          leftCompareExam &&
          rightCompareExam && (
            <div className="rounded-2xl sm:rounded-3xl bg-[var(--color-surface)] border border-sky-200 p-3.5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-sky-200/70">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[var(--color-brand-navy)]">
                    Detailed Comparative Report & Serial ECG Audit
                  </h3>
                  <p className="text-xs text-slate-500">
                    Side-by-side comparison of diagnostic findings, intervals,
                    flagged leads, and physician notes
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
                  <span className="font-extrabold text-[var(--color-brand-blue)]">VS</span>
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
                <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-xs">
                  {[
                    {
                      label: "Heart Rate (HR)",
                      valA: leftCompareExam.aiAnalysis.measurements
                        ?.heartRateBpm,
                      valB: rightCompareExam.aiAnalysis.measurements
                        ?.heartRateBpm,
                      unit: "bpm",
                    },
                    {
                      label: "PR Interval",
                      valA: leftCompareExam.aiAnalysis.measurements
                        ?.prIntervalMs,
                      valB: rightCompareExam.aiAnalysis.measurements
                        ?.prIntervalMs,
                      unit: "ms",
                    },
                    {
                      label: "QRS Duration",
                      valA: leftCompareExam.aiAnalysis.measurements
                        ?.qrsDurationMs,
                      valB: rightCompareExam.aiAnalysis.measurements
                        ?.qrsDurationMs,
                      unit: "ms",
                    },
                    {
                      label: "Corrected QTc",
                      valA: leftCompareExam.aiAnalysis.measurements?.qtcMs,
                      valB: rightCompareExam.aiAnalysis.measurements?.qtcMs,
                      unit: "ms",
                    },
                  ].map((metric) => {
                    const diff = metric.valB != null && metric.valA != null ? metric.valB - metric.valA : 0;
                    return (
                      <div
                        key={metric.label}
                        className="rounded-2xl bg-white border border-sky-100 p-3.5 space-y-1"
                      >
                        <span className="text-[11px] font-bold text-slate-400">
                          {metric.label}
                        </span>
                        <div className="flex items-baseline justify-between">
                          <span className="font-extrabold text-[var(--color-brand-navy)]">
                            {metric.valA} → {metric.valB} {metric.unit}
                          </span>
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
                        </div>
                      </div>
                    );
                  })}
                </div>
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
                            {study.report?.reportTitle ||
                              "12-Lead ECG Clinical Report"}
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
          )}

        {examinations.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-10 text-center space-y-2">
            <FileHeart className="w-9 h-9 text-slate-400 mx-auto" />
            <h3 className="text-sm font-extrabold text-[var(--color-brand-navy)]">
              No ECG Examinations Recorded Yet
            </h3>
          </div>
        ) : (
          <div className="space-y-3">
            {examinations.map((exam) => {
              const isDraft = exam.report?.status !== "Finalized";
              const isActive =
                activeReportExamId === exam.examinationId;
              return (
                <div
                  key={exam.examinationId}
                  className={`rounded-2xl border p-4 sm:p-5 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                    isActive
                      ? "bg-[var(--color-brand-tint)]/60 border-[var(--color-brand-blue)]"
                      : "border-slate-200/80 hover:border-[var(--color-brand-blue)]"
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          exam.riskLevel === "Critical"
                            ? "bg-rose-50 text-[var(--color-brand-pulse)]"
                            : exam.riskLevel === "Moderate"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {exam.riskLevel}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          isDraft
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {isDraft ? "Draft Report" : "Signed & Approved"}
                      </span>
                      <span className="text-sm font-extrabold text-[var(--color-brand-navy)]">
                        {exam.report?.reportTitle ||
                          exam.aiAnalysis?.predictedResult}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(exam.performedAt).toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Activity className="w-3.5 h-3.5" />
                        HR: {formatClinicalMetric(exam.aiAnalysis?.measurements?.heartRateBpm, "bpm", "N/A")}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isDraft && (
                      <button
                        type="button"
                        disabled={isApprovingDraft}
                        onClick={() =>
                          onApproveDraft(exam.examinationId)
                        }
                        className="px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Sign & Approve Draft
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenReport(exam.examinationId)}
                      className="px-4 py-2 rounded-full bg-white border border-sky-200 hover:bg-sky-50 text-[var(--color-brand-navy)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[var(--color-brand-blue)]" />
                      Read / View Report
                    </button>

                    <Link
                      to={`/doctor/examinations/${exam.examinationId}`}
                      className="btn-landing-gradient px-4 py-2 rounded-full text-xs font-bold"
                    >
                      12-Lead XAI Viewer
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
  );
}
