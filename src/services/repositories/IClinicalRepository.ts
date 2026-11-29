import type {
  PatientDto,
  ExaminationDto,
  ConsultationThreadDto,
  DoctorReviewDecision,
} from "../../types/ecg.types";
import type { PatientFormValues } from "../../schemas/patient.schema";
import type { ClinicalNotificationDto } from "../../mock/data/clinicalSeedData";

export interface IClinicalRepository {
  getPatients(): Promise<PatientDto[]>;
  getPatientById(patientId: string): Promise<PatientDto | null>;
  createPatient(values: PatientFormValues): Promise<PatientDto>;
  getExaminations(): Promise<ExaminationDto[]>;
  getExaminationById(examinationId: string): Promise<ExaminationDto | null>;
  signOffExamination(params: {
    examinationId: string;
    decision: DoctorReviewDecision;
    reportTitle: string;
    reportContent: string;
    doctorNotes: string;
  }): Promise<ExaminationDto>;
  getThreads(role: "doctor" | "patient"): Promise<ConsultationThreadDto[]>;
  getNotifications(role: "doctor" | "patient"): Promise<ClinicalNotificationDto[]>;
}
