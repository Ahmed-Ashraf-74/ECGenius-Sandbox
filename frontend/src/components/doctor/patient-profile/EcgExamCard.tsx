import { Link } from "react-router-dom";
import { Activity, Calendar, FileText, ShieldCheck } from "lucide-react";
import { formatClinicalMetric } from "../../../utils/ecgMeasurementValidator";
import type { ExaminationDto } from "../../../types/ecg.types";

interface EcgExamCardProps {
  exam: ExaminationDto;
  isActive: boolean;
  isApprovingDraft: boolean;
  onOpenReport: (examId: string) => void;
  onApproveDraft: (examId: string) => void;
}

export default function EcgExamCard({
  exam,
  isActive,
  isApprovingDraft,
  onOpenReport,
  onApproveDraft,
}: EcgExamCardProps) {
  const isDraft = exam.report?.status !== "Finalized";

  return (
    <div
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
            {exam.report?.reportTitle || exam.aiAnalysis?.predictedResult}
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {new Date(exam.performedAt).toLocaleString()}
          </span>
          <span className="inline-flex items-center gap-1">
            <Activity className="w-3.5 h-3.5" />
            HR:{" "}
            {formatClinicalMetric(
              exam.aiAnalysis?.measurements?.heartRateBpm,
              "bpm",
              "N/A",
            )}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {isDraft && (
          <button
            type="button"
            disabled={isApprovingDraft}
            onClick={() => onApproveDraft(exam.examinationId)}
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
}
