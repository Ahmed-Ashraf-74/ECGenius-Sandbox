import { useState, useEffect } from "react";
import {
  useParams,
  useSearchParams,
  useNavigate,
  Link,
} from "react-router-dom";
import {
  ArrowLeft,
  Edit3,
  Trash2,
  HeartPulse,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import Button from "../../components/common/Button";
import PatientFormModal from "../../components/doctor/PatientFormModal";
import PrintableClinicalReport from "../../components/doctor/PrintableClinicalReport";
import PatientDemographicsCard from "../../components/doctor/patient-profile/PatientDemographicsCard";
import PatientEcgHistorySection from "../../components/doctor/patient-profile/PatientEcgHistorySection";
import DeletePatientConfirmModal from "../../components/doctor/patients/DeletePatientConfirmModal";
import { usePatient, useDeletePatient } from "../../hooks/usePatients";
import { useSubmitDoctorReview } from "../../hooks/useExaminations";

export default function PatientProfilePage() {
  const { patientId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const targetReportId = searchParams.get("report");
  const navigate = useNavigate();

  const [editOpen, setEditOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [selectedReportExamId, setSelectedReportExamId] = useState<
    string | null
  >(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareLeftId, setCompareLeftId] = useState<string>("");
  const [compareRightId, setCompareRightId] = useState<string>("");

  const { data, isLoading, isError, error, refetch } = usePatient(patientId);

  const hasTargetReport = Boolean(
    targetReportId &&
      data?.examinations.some((e) => e.examinationId === targetReportId),
  );
  const effectiveSelectedReportExamId =
    selectedReportExamId ?? (hasTargetReport ? targetReportId : null);

  useEffect(() => {
    if (hasTargetReport) {
      const timer = setTimeout(() => {
        document
          .getElementById("printable-clinical-report")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [hasTargetReport]);

  const baseApproveMutation = useSubmitDoctorReview();
  const approveDraftMutation = {
    ...baseApproveMutation,
    mutate: (examId: string) => {
      const target = data?.examinations.find((e) => e.examinationId === examId);
      baseApproveMutation.mutate(
        {
          examinationId: examId,
          decision: "Approved",
          reportTitle:
            target?.report?.reportTitle || "12-Lead Clinical ECG Report",
          reportContent:
            target?.report?.reportContent ||
            target?.aiAnalysis?.predictedResult ||
            "Approved clinical ECG interpretation.",
          doctorNotes:
            target?.report?.doctorNotes ||
            "Reviewed and signed off from patient history.",
        },
        {
          onSuccess: () => {
            void refetch();
            setToastMsg("Draft report converted to Signed & Approved!");
            setTimeout(() => setToastMsg(null), 4000);
          },
        },
      );
    },
  };

  const baseDeletePatient = useDeletePatient();
  const deletePatientMutation = {
    ...baseDeletePatient,
    mutate: () =>
      baseDeletePatient.mutate(patientId, {
        onSuccess: () => {
          navigate("/doctor/patients");
        },
      }),
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-44 rounded-3xl bg-white animate-pulse" />
        <div className="h-64 rounded-3xl bg-white animate-pulse" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-3xl bg-white border border-rose-200 p-10 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-[var(--color-brand-pulse)] mx-auto" />
        <h2 className="text-xl font-extrabold text-[var(--color-brand-navy)]">
          Patient Record Unavailable
        </h2>
        <p className="text-sm text-slate-500">
          {(error as Error)?.message || "Could not load patient profile."}
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/doctor/patients">
            <Button variant="ghost" size="sm">
              Back to Directory
            </Button>
          </Link>
          <Button variant="primary" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const { patient, examinations } = data;
  const activeReportExam =
    examinations.find((e) => e.examinationId === effectiveSelectedReportExamId) ||
    examinations[0];

  const leftCompareExam =
    examinations.find((e) => e.examinationId === compareLeftId) ||
    examinations[0];
  const rightCompareExam =
    examinations.find((e) => e.examinationId === compareRightId) ||
    examinations[1] ||
    examinations[0];

  const handleOpenReport = (examId: string) => {
    setSelectedReportExamId(examId);
    setTimeout(() => {
      document
        .getElementById("printable-clinical-report")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  // طباعة تقرير المقارنة بين فحصين في نافذة PDF نظيفة
  const handlePrintComparison = () => {
    if (!leftCompareExam || !rightCompareExam) return;
    window.print();
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-dash-card">
      {toastMsg && (
        <div className="rounded-2xl bg-emerald-600 text-white px-5 py-3.5 shadow-lg flex items-center gap-2 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* شريط العودة والأزرار الثلاثة الموحدة بدون أي تكرار */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/doctor/patients"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-brand-navy)] hover:text-[var(--color-brand-blue)]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Patients Directory
        </Link>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* زر بدء فحص جديد بلون سماوي مميز وواضح */}
          <Link
            to={`/doctor/start-exam?patientId=${patient.patientId}`}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[var(--color-brand-blue)] to-[var(--color-brand-cyan)] hover:from-[var(--color-brand-blue-dark)] hover:to-[var(--color-brand-blue)] text-white text-xs font-extrabold shadow-md hover:shadow-lg transition"
          >
            <HeartPulse className="w-4 h-4 text-white" />
            Start New ECG Exam
          </Link>

          <Button variant="primary" size="sm" onClick={() => setEditOpen(true)}>
            <Edit3 className="w-3.5 h-3.5" />
            Edit Patient Info
          </Button>

          <Button
            variant="danger"
            size="sm"
            onClick={() => setConfirmDeleteOpen(true)}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Patient
          </Button>
        </div>
      </div>


      <PatientDemographicsCard patient={patient} />

      <PatientEcgHistorySection
        examinations={examinations}
        compareMode={compareMode}
        onToggleCompareMode={() => setCompareMode((c) => !c)}
        onChangeCompareLeft={setCompareLeftId}
        onChangeCompareRight={setCompareRightId}
        leftCompareExam={leftCompareExam}
        rightCompareExam={rightCompareExam}
        onPrintComparison={handlePrintComparison}
        activeReportExamId={activeReportExam?.examinationId}
        onOpenReport={handleOpenReport}
        onApproveDraft={(examId) => approveDraftMutation.mutate(examId)}
        isApprovingDraft={approveDraftMutation.isPending}
      />

      {/* Selected Report Viewer & Branded PDF Download */}
      {activeReportExam && <PrintableClinicalReport exam={activeReportExam} />}

      <PatientFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        editingPatient={patient}
        onSuccessMessage={(msg) => {
          setToastMsg(msg);
          setTimeout(() => setToastMsg(null), 4000);
        }}
      />

      <DeletePatientConfirmModal
        patient={confirmDeleteOpen ? patient : null}
        isPending={deletePatientMutation.isPending}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={() => deletePatientMutation.mutate()}
      />
    </div>
  );
}
