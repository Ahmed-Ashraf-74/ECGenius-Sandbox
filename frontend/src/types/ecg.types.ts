export const ECG_LEAD_ORDER = [
  "I",
  "II",
  "III",
  "aVR",
  "aVL",
  "aVF",
  "V1",
  "V2",
  "V3",
  "V4",
  "V5",
  "V6",
] as const;

export type EcgLeadName = (typeof ECG_LEAD_ORDER)[number];

export type ClinicalRiskLevel = "Critical" | "Moderate" | "Normal";
export type PatientProfileStatus = "Active" | "Incomplete" | "Archived";

/** Backend ECGenius.API ExaminationStatus enum values */
export type BackendExaminationStatus =
  | "Recorded"
  | "Processing"
  | "Completed"
  | "Failed";

/** Frontend UI workflow statuses */
export type ExaminationStatus =
  | "Pending"
  | "Completed"
  | "Reviewed"
  | "Flagged";

export function normalizeExaminationStatus(
  status: BackendExaminationStatus | ExaminationStatus | string,
): ExaminationStatus {
  switch (status) {
    case "Recorded":
    case "Processing":
    case "Pending":
      return "Pending";
    case "Failed":
    case "Flagged":
      return "Flagged";
    case "Reviewed":
      return "Reviewed";
    case "Completed":
    default:
      return "Completed";
  }
}

export type DoctorReviewDecision = "Approved" | "Modified" | "NeedsReRecording";
export type ReportStatus = "Draft" | "Finalized";

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface PatientDto {
  patientId: string;
  userId: string;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  dateOfBirth: string | null;
  age: number | null;
  gender: "Male" | "Female" | "Other";
  bloodType?: string | null;
  address?: string | null;
  profileStatus: PatientProfileStatus;
  latestRiskLevel: ClinicalRiskLevel;
  examinationsCount: number;
  createdAt: string;
}

export interface EcgMeasurements {
  heartRateBpm: number | null;
  prIntervalMs: number | null;
  qrsDurationMs: number | null;
  qtIntervalMs: number | null;
  qtcMs: number | null;
}

export interface AiAnalysisDto {
  analysisId: string;
  examinationId: string;
  predictedResult: string | null;
  confidenceScore: number | null;
  modelVersion: string | null;
  inferenceLatencyMs: number | null;
  measurements: EcgMeasurements | null;
  xaiLeadWeights?: Partial<Record<EcgLeadName, number>> | null;
  clinicalRationale?: string | null;
}

export interface ClinicalReportDto {
  reportId: string;
  examinationId: string;
  reportTitle: string;
  reportContent: string;
  status: ReportStatus;
  doctorNotes?: string | null;
  signedByDoctorName?: string | null;
}

/**
 * Examination Summary Contract for list views (DoctorDashboard, ExaminationsPage,
 * PatientProfilePage, ReportsPage). Aligns core Backend ExaminationSummaryResponse
 * fields with clinical display fields required by UI cards and tables.
 */
export interface ExaminationSummaryDto {
  examinationId: string;
  patientId: string;
  patientName: string;
  patientAge: number | null;
  patientGender: "Male" | "Female" | "Other";
  performedAt: string;
  status: ExaminationStatus;
  riskLevel: ClinicalRiskLevel;
  predictedResult: string | null;
  confidenceScore: number | null;
  reportStatus?: ReportStatus | null;
}

export interface ExaminationDto {
  examinationId: string;
  patientId: string;
  patientName: string;
  patientAge: number | null;
  patientGender: "Male" | "Female" | "Other";
  performedAt: string;
  samplingRateHz: number | null;
  durationSeconds: number | null;
  signalQuality: "Good" | "Acceptable" | "Poor" | null;
  status: ExaminationStatus;
  riskLevel: ClinicalRiskLevel;
  aiAnalysis?: AiAnalysisDto | null;
  report?: ClinicalReportDto | null;
}

export type EcgExaminationDto = ExaminationDto;

export type ConsultationTier =
  | "PrimaryFree"
  | "NewDoctorPaid"
  | "OneTimeGuestPaid";

export interface ChatAttachmentDto {
  fileName: string;
  fileSizeLabel: string;
  fileCategory: "image" | "pdf" | "wfdb" | "other";
  previewUrl?: string;
}

export interface ChatMessageDto {
  messageId: string;
  senderRole: "patient" | "doctor";
  senderName: string;
  text: string;
  sentAt: string;
  attachedExamId?: string;
  attachment?: ChatAttachmentDto;
}

export interface ConsultationThreadDto {
  threadId: string;
  patientId?: string | null;
  patientName: string;
  patientAge: number;
  doctorId?: string;
  doctorName?: string;
  doctorSpecialty?: string;
  tier: ConsultationTier;
  isPaid: boolean;
  feeEgp: number;
  status: "Active" | "Completed" | "AwaitingPayment";
  unreadCount: number;
  doctorUnreadCount?: number;
  patientUnreadCount?: number;
  lastMessageAt: string;
  messages: ChatMessageDto[];
}
