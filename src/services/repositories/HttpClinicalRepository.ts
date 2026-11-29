import type { IClinicalRepository } from "./IClinicalRepository";
import type {
  PatientDto,
  ExaminationDto,
  ConsultationThreadDto,
} from "../../types/ecg.types";
import type { ClinicalNotificationDto } from "../../mock/data/clinicalSeedData";
import { apiClient } from "../api";

export class HttpClinicalRepository implements IClinicalRepository {
  async getPatients(): Promise<PatientDto[]> {
    const { data } = await apiClient.get<PatientDto[]>("/patients");
    return data;
  }
  async getPatientById(patientId: string): Promise<PatientDto | null> {
    const { data } = await apiClient.get<PatientDto>(`/patients/${patientId}`);
    return data;
  }
  async createPatient(values: Parameters<IClinicalRepository["createPatient"]>[0]): Promise<PatientDto> {
    const { data } = await apiClient.post<PatientDto>("/patients", values);
    return data;
  }
  async getExaminations(): Promise<ExaminationDto[]> {
    const { data } = await apiClient.get<ExaminationDto[]>("/examinations");
    return data;
  }
  async getExaminationById(examinationId: string): Promise<ExaminationDto | null> {
    const { data } = await apiClient.get<ExaminationDto>(`/examinations/${examinationId}`);
    return data;
  }
  async signOffExamination(params: Parameters<IClinicalRepository["signOffExamination"]>[0]): Promise<ExaminationDto> {
    const { examinationId, ...payload } = params;
    const { data } = await apiClient.patch<ExaminationDto>(`/examinations/${examinationId}/sign-off`, payload);
    return data;
  }
  async getThreads(role: "doctor" | "patient"): Promise<ConsultationThreadDto[]> {
    const { data } = await apiClient.get<ConsultationThreadDto[]>("/consultations", { params: { role } });
    return data;
  }
  async getNotifications(role: "doctor" | "patient"): Promise<ClinicalNotificationDto[]> {
    const { data } = await apiClient.get<ClinicalNotificationDto[]>("/notifications", { params: { role } });
    return data;
  }
}
