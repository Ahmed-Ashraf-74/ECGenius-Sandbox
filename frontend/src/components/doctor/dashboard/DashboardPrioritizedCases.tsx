import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PatientAvatar from "../../common/PatientAvatar";
import type { ExaminationDto } from "../../../types/ecg.types";

interface DashboardPrioritizedCasesProps {
  examinations: ExaminationDto[];
}

export default function DashboardPrioritizedCases({
  examinations,
}: DashboardPrioritizedCasesProps) {
  return (
      <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-7 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-[var(--color-brand-navy)]">
              Prioritized Cases Needing Review
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Select any case to open the dedicated 12-Lead XAI Examination Room
            </p>
          </div>
          <Link
            to="/doctor/examinations"
            className="text-xs font-bold text-[var(--color-brand-blue)] hover:text-[var(--color-brand-navy)] inline-flex items-center gap-1"
          >
            View All Examinations <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {examinations.slice(0, 4).map((exam) => (
            <div
              key={exam.examinationId}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start sm:items-center gap-3 sm:gap-3.5 min-w-0">
                <PatientAvatar
                  name={exam.patientName}
                  gender={exam.patientGender}
                  size="md"
                />
                <div>
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <Link
                      to={`/doctor/patients/${exam.patientId}`}
                      className="text-sm font-extrabold text-[var(--color-brand-navy)] hover:text-[var(--color-brand-blue)]"
                    >
                      {exam.patientName}
                    </Link>
                    <span className="text-xs font-medium text-slate-400">
                      - {exam.patientAge}y ({exam.patientGender})
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        exam.riskLevel === "Critical"
                          ? "bg-[var(--color-brand-pulse)] animate-ping"
                          : exam.riskLevel === "Moderate"
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                      }`}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {exam.aiAnalysis?.predictedResult} •{" "}
                    <strong className="text-[var(--color-brand-blue)]">
                      {exam.aiAnalysis?.confidenceScore}% AI Confidence
                    </strong>
                  </p>
                </div>
              </div>

              <Link
                to={`/doctor/examinations/${exam.examinationId}`}
                className="btn-landing-gradient px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 w-full sm:w-auto"
              >
                <span>Inspect 12-Lead ECG</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
  );
}
