import type { IClinicalRepository } from "./IClinicalRepository";
import { patientsDomainService } from "../domains/patients.service";
import { examinationsDomainService } from "../domains/examinations.service";
import { consultationsDomainService } from "../domains/consultations.service";
import { notificationsDomainService } from "../domains/notifications.service";

export class MockClinicalRepository implements IClinicalRepository {
  async getPatients() {
    const res = await patientsDomainService.getPatients({ page: 1, pageSize: 100 });
    return res.items;
  }
  async getPatientById(patientId: string) {
    const res = await patientsDomainService.getPatientById(patientId);
    return res.patient;
  }
  createPatient(values: Parameters<IClinicalRepository["createPatient"]>[0]) {
    return patientsDomainService.createPatient(values);
  }
  getExaminations() {
    return examinationsDomainService.getExaminations();
  }
  getExaminationById(examinationId: string) {
    return examinationsDomainService.getExaminationById(examinationId);
  }
  signOffExamination(params: Parameters<IClinicalRepository["signOffExamination"]>[0]) {
    return examinationsDomainService.submitDoctorReview(params);
  }
  getThreads(_role: "doctor" | "patient") {
    return consultationsDomainService.getConsultationThreads();
  }
  getNotifications(_role: "doctor" | "patient") {
    return notificationsDomainService.getNotifications();
  }
}
