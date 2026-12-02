import EcgHistoryHeader from "./EcgHistoryHeader";
import EcgSerialComparison from "./EcgSerialComparison";
import EcgExamCard from "./EcgExamCard";
import EcgHistoryEmptyState from "./EcgHistoryEmptyState";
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
      <EcgHistoryHeader
        totalCount={examinations.length}
        compareMode={compareMode}
        onToggleCompareMode={onToggleCompareMode}
      />

      {compareMode &&
        examinations.length >= 2 &&
        leftCompareExam &&
        rightCompareExam && (
          <EcgSerialComparison
            examinations={examinations}
            leftCompareExam={leftCompareExam}
            rightCompareExam={rightCompareExam}
            onChangeCompareLeft={onChangeCompareLeft}
            onChangeCompareRight={onChangeCompareRight}
            onPrintComparison={onPrintComparison}
          />
        )}

      {examinations.length === 0 ? (
        <EcgHistoryEmptyState />
      ) : (
        <div className="space-y-3">
          {examinations.map((exam) => (
            <EcgExamCard
              key={exam.examinationId}
              exam={exam}
              isActive={activeReportExamId === exam.examinationId}
              isApprovingDraft={isApprovingDraft}
              onOpenReport={onOpenReport}
              onApproveDraft={onApproveDraft}
            />
          ))}
        </div>
      )}
    </div>
  );
}
