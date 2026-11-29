import type {
  ExaminationDto,
  DoctorReviewDecision,
} from "../../types/ecg.types";
import { sleep, state, persistState, pushNotification } from "../../mock/store";

export const examinationsDomainService = {
  async getExaminations(): Promise<ExaminationDto[]> {
    await sleep(130);
    return [...state.examinations].sort(
      (a, b) =>
        new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime(),
    );
  },

  async getExaminationById(examinationId: string): Promise<ExaminationDto> {
    await sleep(120);
    const found = state.examinations.find(
      (e) => e.examinationId === examinationId,
    );
    if (!found) throw new Error("ECG examination not found.");
    return found;
  },

  async createExamination(payload: {
    patientId: string;
    sourceLabel: string;
  }): Promise<ExaminationDto> {
    await sleep(200);
    const patient = state.patients.find(
      (p) => p.patientId === payload.patientId,
    );
    if (!patient) throw new Error("Selected patient was not found.");

    let examSeq = state.nextExamSeq;
    while (
      state.examinations.some((e) => e.examinationId === `exam-${examSeq}`)
    ) {
      examSeq += 1;
    }
    state.nextExamSeq = examSeq + 1;

    const examinationId = `exam-${examSeq}`;

    const newExam: ExaminationDto = {
      examinationId,
      patientId: patient.patientId,
      patientName: patient.fullName,
      patientAge: patient.age,
      patientGender: patient.gender,
      performedAt: new Date().toISOString(),
      samplingRateHz: 500,
      durationSeconds: 10,
      signalQuality: "Good",
      status: "Flagged",
      riskLevel: "Critical",
      aiAnalysis: {
        analysisId: `ai-${examSeq + 4000}`,
        examinationId,
        predictedResult: "Anterior ST-Segment Elevation & T-Wave Inversion",
        confidenceScore: 95.6,
        modelVersion: "ResNet1D-ECG-v2.4 (XAI-GradCAM)",
        inferenceLatencyMs: 139,
        clinicalRationale: `Acquired via ${payload.sourceLabel}. Automated 12-lead ResNet1D inference flagged precordial ST elevation in leads V2–V3 with secondary repolarization shift.`,
        measurements: {
          heartRateBpm: 94,
          prIntervalMs: 162,
          qrsDurationMs: 96,
          qtIntervalMs: 374,
          qtcMs: 436,
        },
        xaiLeadWeights: {
          I: 0.24,
          II: 0.38,
          III: 0.31,
          aVR: 0.16,
          aVL: 0.28,
          aVF: 0.34,
          V1: 0.58,
          V2: 0.91,
          V3: 0.94,
          V4: 0.72,
          V5: 0.35,
          V6: 0.22,
        },
      },
      report: {
        reportId: `rep-${examSeq + 2000}`,
        examinationId,
        reportTitle: "12-Lead AI ECG Diagnostic Report (Draft)",
        reportContent:
          "Sinus rhythm at 94 bpm with focal anterior ST-segment elevation in leads V2–V3 detected by ResNet1D-XAI.",
        doctorNotes: "Awaiting cardiologist review and sign-off.",
        status: "Draft",
      },
    };

    state.examinations = [newExam, ...state.examinations];
    state.patients = state.patients.map((p) =>
      p.patientId === patient.patientId
        ? {
            ...p,
            latestRiskLevel: "Critical",
            examinationsCount: state.examinations.filter(
              (e) => e.patientId === patient.patientId,
            ).length,
          }
        : p,
    );

    pushNotification(
      "Critical Alert",
      `New AI ECG analysis (${examinationId.toUpperCase()}) flagged for ${patient.fullName}`,
      `/doctor/examinations/${examinationId}`,
    );
    persistState();
    return newExam;
  },

  async submitDoctorReview(payload: {
    examinationId: string;
    decision: DoctorReviewDecision;
    reportTitle: string;
    reportContent: string;
    doctorNotes: string;
  }): Promise<ExaminationDto> {
    await sleep(180);
    const idx = state.examinations.findIndex(
      (e) => e.examinationId === payload.examinationId,
    );
    if (idx === -1) throw new Error("Examination record not found.");

    const current = state.examinations[idx];
    const isFinal =
      payload.decision === "Approved" || payload.decision === "Modified";

    const updated: ExaminationDto = {
      ...current,
      status: payload.decision === "NeedsReRecording" ? "Flagged" : "Reviewed",
      report: {
        reportId: current.report?.reportId || `rep-${Date.now()}`,
        examinationId: current.examinationId,
        reportTitle: payload.reportTitle,
        reportContent: payload.reportContent,
        doctorNotes: payload.doctorNotes,
        status: isFinal ? "Finalized" : "Draft",
      },
    };

    state.examinations[idx] = updated;
    pushNotification(
      "Report Finalized",
      `${isFinal ? "Signed & Finalized" : "Updated"} report for ${current.patientName} (${current.examinationId.toUpperCase()})`,
      `/doctor/patients/${current.patientId}?report=${current.examinationId}`,
    );
    persistState();
    return updated;
  }
};
