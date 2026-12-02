import { useState, type FormEvent } from "react";
import { useParams, Link } from "react-router-dom";
import {
  CheckCircle2,
} from "lucide-react";
import PatientAvatar from "../../components/common/PatientAvatar";
import PrintableClinicalReport from "../../components/doctor/PrintableClinicalReport";
import EcgViewerToolbar from "../../components/doctor/EcgViewerToolbar";
import LeadAnnotationDrawer from "../../components/doctor/LeadAnnotationDrawer";
import DoctorSignOffPanel from "../../components/doctor/DoctorSignOffPanel";
import { useExaminations, useSubmitDoctorReview } from "../../hooks/useExaminations";
import { buildEcgLeadPath } from "../../utils/ecgWaveformEngine";
import {
  ECG_LEAD_ORDER,
  type DoctorReviewDecision,
  type EcgLeadName,
} from "../../types/ecg.types";



export default function ExaminationDetailPage() {
  const { examinationId = "exam-5001" } = useParams();

  const [showXai, setShowXai] = useState(true);
  const [gainScale, setGainScale] = useState<number>(1);
  const [compareBaseline, setCompareBaseline] = useState(false);
  const [selectedLead, setSelectedLead] = useState<EcgLeadName>("V3");

  // Per-lead isolated manual annotations map
  const [leadAnnotations, setLeadAnnotations] = useState<
    Partial<Record<EcgLeadName, Array<{ id: string; note: string }>>>
  >({
    V3: [{ id: "pin-1", note: "J-point elevation +3.2mm observed at 4.1s" }],
  });
  const [newMarkerNote, setNewMarkerNote] = useState("");

  const [decision, setDecision] = useState<DoctorReviewDecision>("Approved");
  const [reportTitle, setReportTitle] = useState("");
  const [reportContent, setReportContent] = useState("");
  const [doctorNotes, setDoctorNotes] = useState("");
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const { data: exams = [], isLoading } = useExaminations();

  const exam = exams.find((e) => e.examinationId === examinationId) || exams[0];

  const [syncedExamId, setSyncedExamId] = useState<string | null>(null);
  if (exam && exam.examinationId !== syncedExamId) {
    setSyncedExamId(exam.examinationId);
    setReportTitle(exam.report?.reportTitle || "12-Lead Clinical ECG Report");
    setReportContent(
      exam.report?.reportContent || exam.aiAnalysis?.predictedResult || "",
    );
    setDoctorNotes(exam.report?.doctorNotes || "");
  }

  const baseSignOff = useSubmitDoctorReview();
  const signOffMutation = {
    ...baseSignOff,
    mutate: () =>
      baseSignOff.mutate(
        {
          examinationId: exam!.examinationId,
          decision,
          reportTitle,
          reportContent,
          doctorNotes,
        },
        {
          onSuccess: () => {
            setSavedBanner("Report synced & saved to patient history!");
            setTimeout(() => setSavedBanner(null), 4000);
          },
        },
      ),
  };

  if (isLoading || !exam) {
    return <div className="h-96 rounded-3xl bg-white animate-pulse" />;
  }

  const currentLeadNotes = leadAnnotations[selectedLead] || [];

  const handleAddAnnotation = (e: FormEvent) => {
    e.preventDefault();
    if (!newMarkerNote.trim()) return;
    setLeadAnnotations((prev) => ({
      ...prev,
      [selectedLead]: [
        { id: `pin-${Date.now()}`, note: newMarkerNote.trim() },
        ...(prev[selectedLead] || []),
      ],
    }));
    setNewMarkerNote("");
  };

  const handleRemoveAnnotation = (lead: EcgLeadName, pinId: string) => {
    setLeadAnnotations((prev) => ({
      ...prev,
      [lead]: (prev[lead] || []).filter((item) => item.id !== pinId),
    }));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-dash-card">
      {savedBanner && (
        <div className="rounded-2xl bg-emerald-600 text-white px-5 py-3.5 shadow-lg flex items-center gap-2 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5" />
          <span>{savedBanner}</span>
        </div>
      )}

      <EcgViewerToolbar
        gainScale={gainScale}
        compareBaseline={compareBaseline}
        showXai={showXai}
        onZoomOut={() =>
          setGainScale((g) => Math.max(0.5, Number((g - 0.25).toFixed(2))))
        }
        onZoomIn={() =>
          setGainScale((g) => Math.min(2.5, Number((g + 0.25).toFixed(2))))
        }
        onToggleBaseline={() => setCompareBaseline((c) => !c)}
        onToggleXai={() => setShowXai((s) => !s)}
      />

      {/* Main Split: 12-Lead Matrix + Per-Lead Isolated Pins (8 Cols) & Sign-Off (4 Cols) */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <PatientAvatar
                  name={exam.patientName}
                  gender={exam.patientGender}
                  size="md"
                />
                <div>
                  <Link
                    to={`/doctor/patients/${exam.patientId}`}
                    className="text-lg font-extrabold text-[var(--color-brand-navy)] hover:text-[var(--color-brand-blue)]"
                  >
                    {exam.patientName} • {exam.examinationId.toUpperCase()}
                  </Link>
                  <p className="text-xs font-bold text-[var(--color-brand-pulse)] mt-0.5">
                    AI Prediction: {exam.aiAnalysis?.predictedResult} (
                    {exam.aiAnalysis?.confidenceScore}% confidence)
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                Signal Quality: {exam.signalQuality}
              </span>
            </div>

            {/* 12-Lead Grid with Per-Lead Pin Counter */}
            {compareBaseline && (<div className="px-3.5 py-2 rounded-2xl bg-slate-100 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"><span className="font-bold text-[var(--color-brand-navy)]">Side-by-Side Baseline Overlay Active (Current Patient Trace vs. Healthy Sinus Reference)</span><span className="inline-flex items-center gap-4 font-semibold text-slate-600"><span className="inline-flex items-center gap-1.5"><span className="w-4 h-0.5 bg-[var(--color-brand-navy)] inline-block"></span>Patient ECG</span><span className="inline-flex items-center gap-1.5"><span className="w-4 border-t-2 border-dashed border-slate-400 inline-block"></span>Normal Baseline</span></span></div>)}<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {ECG_LEAD_ORDER.map((lead) => {
                const weight = exam.aiAnalysis?.xaiLeadWeights?.[lead] ?? 0.2;
                const high = showXai && weight >= 0.75;
                const focused = selectedLead === lead;
                const pinCount = (leadAnnotations[lead] || []).length;

                return (
                  <button
                    key={lead}
                    type="button"
                    onClick={() => setSelectedLead(lead)}
                    className={`text-left rounded-2xl p-3 border transition cursor-pointer relative overflow-hidden ${
                      focused
                        ? "ring-2 ring-[var(--color-brand-blue)] border-[var(--color-brand-blue)] bg-white"
                        : high
                          ? "bg-rose-50/70 border-rose-300"
                          : "bg-[var(--color-surface)] border-slate-200/80"
                    }`}
                  >
                    {showXai && weight >= 0.55 && (
                      <div
                        style={{ opacity: Math.min(0.3, weight * 0.34) }}
                        className={`pointer-events-none absolute inset-y-0 left-[34%] w-[26%] ${
                          weight >= 0.75 ? "bg-[var(--color-brand-pulse)]" : "bg-[var(--color-brand-blue)]"
                        }`}
                      />
                    )}
                    <div className="flex items-center justify-between text-[11px] relative z-10">
                      <span className="font-black text-[var(--color-brand-navy)] flex items-center gap-1">
                        {lead}
                        {pinCount > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full bg-[var(--color-brand-blue)] text-white text-[9px] font-bold">
                            {pinCount} pin
                          </span>
                        )}
                      </span>
                      {showXai && (
                        <span className="text-[10px] font-mono font-bold text-[var(--color-brand-blue)]">
                          {Math.round(weight * 100)}%
                        </span>
                      )}
                    </div>
                    <svg
                      viewBox="0 0 220 56"
                      style={{ height: `${Math.round(48 * gainScale)}px` }} className="w-full mt-1 relative z-10 transition-all duration-200"
                    >
                      {compareBaseline && (
                        <path
                          d={buildEcgLeadPath(lead, false, gainScale)}
                          fill="none"
                          stroke="var(--color-chart-muted)"
                          strokeWidth="1.4"
                          strokeDasharray="3 3"
                        />
                      )}
                      <path
                        d={buildEcgLeadPath(
                          lead,
                          exam.riskLevel !== "Normal",
                          gainScale,
                        )}
                        fill="none"
                        stroke={high ? "var(--color-brand-pulse)" : "var(--color-brand-navy)"}
                        strokeWidth="2"
                      />
                    </svg>
                  </button>
                );
              })}
            </div>
          </div>

          <LeadAnnotationDrawer
            selectedLead={selectedLead}
            notes={currentLeadNotes}
            newMarkerNote={newMarkerNote}
            onNoteInputChange={setNewMarkerNote}
            onAddAnnotation={handleAddAnnotation}
            onRemoveAnnotation={handleRemoveAnnotation}
          />
        </div>

        <DoctorSignOffPanel
          decision={decision}
          reportTitle={reportTitle}
          reportContent={reportContent}
          doctorNotes={doctorNotes}
          isPending={signOffMutation.isPending}
          onDecisionChange={setDecision}
          onReportTitleChange={setReportTitle}
          onReportContentChange={setReportContent}
          onDoctorNotesChange={setDoctorNotes}
          onSubmit={() => signOffMutation.mutate()}
        />
      </div>

      {/* Live Unified Report Preview & PDF Export (Matches Reports & Patient Profile) */}
      <PrintableClinicalReport
        exam={exam}
        customTitle={reportTitle}
        customContent={reportContent}
        customNotes={doctorNotes}
      />
    </div>
  );
}

