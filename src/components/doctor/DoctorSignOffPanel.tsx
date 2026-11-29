import type { FormEvent } from "react";
import { Stethoscope } from "lucide-react";
import Button from "../common/Button";
import type { DoctorReviewDecision } from "../../types/ecg.types";

interface DoctorSignOffPanelProps {
  decision: DoctorReviewDecision;
  reportTitle: string;
  reportContent: string;
  doctorNotes: string;
  isPending: boolean;
  onDecisionChange: (decision: DoctorReviewDecision) => void;
  onReportTitleChange: (val: string) => void;
  onReportContentChange: (val: string) => void;
  onDoctorNotesChange: (val: string) => void;
  onSubmit: () => void;
}

export default function DoctorSignOffPanel({
  decision,
  reportTitle,
  reportContent,
  doctorNotes,
  isPending,
  onDecisionChange,
  onReportTitleChange,
  onReportContentChange,
  onDoctorNotesChange,
  onSubmit,
}: DoctorSignOffPanelProps) {
  return (
    <div className="lg:col-span-4 rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs">
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          onSubmit();
        }}
        className="space-y-4"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <Stethoscope className="w-5 h-5 text-[var(--color-brand-blue)]" />
          <h3 className="text-base font-extrabold text-[var(--color-brand-navy)]">
            Doctor Review & Sign-off
          </h3>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              "Approved",
              "Modified",
              "NeedsReRecording",
            ] as DoctorReviewDecision[]
          ).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onDecisionChange(opt)}
              className={`py-2 rounded-full text-[11px] font-extrabold transition cursor-pointer ${
                decision === opt
                  ? "btn-landing-gradient text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {opt === "NeedsReRecording" ? "Re-Record" : opt}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--color-brand-navy)] mb-1">
            Report Title
          </label>
          <input
            type="text"
            value={reportTitle}
            onChange={(e) => onReportTitleChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100/80 text-xs font-semibold text-slate-800"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--color-brand-navy)] mb-1">
            Clinical Interpretation
          </label>
          <textarea
            rows={4}
            value={reportContent}
            onChange={(e) => onReportContentChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100/80 text-xs text-slate-800"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--color-brand-navy)] mb-1">
            Medical Notes & Follow-up Plan
          </label>
          <textarea
            rows={3}
            value={doctorNotes}
            onChange={(e) => onDoctorNotesChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100/80 text-xs text-slate-800"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isPending}
          className="w-full"
        >
          {isPending ? "Saving..." : "Finalize & Sync to Patient"}
        </Button>
      </form>
    </div>
  );
}
