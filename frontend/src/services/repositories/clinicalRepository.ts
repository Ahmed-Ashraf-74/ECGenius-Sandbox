import { apiClient, USE_MOCK_API } from "../api";
import {
  clinicalService,
  type ClinicalNotificationDto,
} from "../clinicalMockService";
import type {
  PatientDto,
  ExaminationDto,
  ConsultationThreadDto,
  DoctorReviewDecision,
} from "../../types/ecg.types";
import type { PatientFormValues } from "../../schemas/patient.schema";

export type IClinicalRepository = typeof clinicalService;

const httpClinicalRepository: IClinicalRepository = {
  async getPatients(params) {
    const { data } = await apiClient.get("/patients", { params });
    return data;
  },
  async getPatientById(patientId) {
    const { data } = await apiClient.get(`/patients/${patientId}`);
    return data;
  },
  async createPatient(values: PatientFormValues): Promise<PatientDto> {
    const { data } = await apiClient.post("/patients", values);
    return data;
  },
  async updatePatient(patientId, values) {
    const { data } = await apiClient.put(`/patients/${patientId}`, values);
    return data;
  },
  async deletePatient(patientId: string): Promise<void> {
    await apiClient.delete(`/patients/${patientId}`);
  },
  async getExaminations(): Promise<ExaminationDto[]> {
    const { data } = await apiClient.get("/examinations");
    return data;
  },
  async getExaminationById(examinationId: string): Promise<ExaminationDto> {
    const { data } = await apiClient.get(`/examinations/${examinationId}`);
    return data;
  },
  async createExamination(payload) {
    const { data } = await apiClient.post("/examinations", payload);
    return data;
  },
  async submitDoctorReview(payload: {
    examinationId: string;
    decision: DoctorReviewDecision;
    doctorNotes: string;
    overrideDiagnosis?: string;
  }) {
    const { data } = await apiClient.post(
      `/examinations/${payload.examinationId}/review`,
      payload,
    );
    return data;
  },
  async getNotifications(): Promise<ClinicalNotificationDto[]> {
    const { data } = await apiClient.get("/notifications");
    return data;
  },
  async markNotificationRead(id: string): Promise<void> {
    await apiClient.patch(`/notifications/${id}/read`);
  },
  async markAllNotificationsRead(): Promise<void> {
    await apiClient.patch("/notifications/read-all");
  },
  async getConsultationThreads(): Promise<ConsultationThreadDto[]> {
    const { data } = await apiClient.get("/consultations/threads");
    return data;
  },
  async startOrGetConsultationThread(payload) {
    const { data } = await apiClient.post("/consultations/threads", payload);
    return data;
  },
  async unlockConsultationPayment(payload) {
    const { data } = await apiClient.post(
      `/consultations/threads/${payload.threadId}/pay`,
      payload,
    );
    return data;
  },
  async sendConsultationMessage(payload) {
    const { data } = await apiClient.post(
      `/consultations/threads/${payload.threadId}/messages`,
      payload,
    );
    return data;
  },
  async markConsultationThreadRead(threadId, readerRole) {
    await apiClient.patch(`/consultations/threads/${threadId}/read`, {
      readerRole,
    });
  },
};

export const clinicalRepository: IClinicalRepository = USE_MOCK_API
  ? clinicalService
  : httpClinicalRepository;
