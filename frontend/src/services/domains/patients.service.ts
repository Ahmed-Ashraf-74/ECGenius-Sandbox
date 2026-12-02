import type {
  PatientDto,
  ExaminationDto,
  PaginatedResponse,
  PatientProfileStatus,
  ClinicalRiskLevel,
} from "../../types/ecg.types";
import type { PatientFormValues } from "../../schemas/patient.schema";
import { sleep, calculateAge, state, persistState, pushNotification } from "../../mock/store";

export const patientsDomainService = {
  async getPatients(params: {
    search?: string;
    status?: PatientProfileStatus | "All";
    risk?: ClinicalRiskLevel | "All";
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedResponse<PatientDto>> {
    await sleep(140);
    const q = (params.search || "").trim().toLowerCase();
    const filtered = state.patients.filter((p) => {
      const matchesSearch =
        !q ||
        p.fullName.toLowerCase().includes(q) ||
        p.patientId.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        (p.phoneNumber ?? "").toLowerCase().includes(q);
      const matchesStatus =
        !params.status ||
        params.status === "All" ||
        p.profileStatus === params.status;
      const matchesRisk =
        !params.risk ||
        params.risk === "All" ||
        p.latestRiskLevel === params.risk;
      return matchesSearch && matchesStatus && matchesRisk;
    });

    const page = params.page || 1;
    const pageSize = params.pageSize || 10;
    const totalCount = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;

    return {
      items: filtered.slice(start, start + pageSize),
      page: safePage,
      pageSize,
      totalCount,
      totalPages,
    };
  },

  async getPatientById(
    patientId: string,
  ): Promise<{ patient: PatientDto; examinations: ExaminationDto[] }> {
    await sleep(130);
    const patient = state.patients.find((p) => p.patientId === patientId);
    if (!patient) throw new Error("Patient record not found.");
    const examinations = state.examinations
      .filter((e) => e.patientId === patientId)
      .sort(
        (a, b) =>
          new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime(),
      );
    return { patient, examinations };
  },

  async createPatient(values: PatientFormValues): Promise<PatientDto> {
    await sleep(180);
    const duplicateEmail = state.patients.some(
      (p) => p.email.toLowerCase() === values.email.trim().toLowerCase(),
    );
    if (duplicateEmail) {
      throw new Error("A patient with this email address already exists.");
    }
    const duplicatePhone = state.patients.some(
      (p) =>
        (p.phoneNumber ?? "").replace(/\s+/g, "") ===
        values.phoneNumber.replace(/\s+/g, ""),
    );
    if (duplicatePhone) {
      throw new Error("A patient with this phone number already exists.");
    }

    // توليد ID تسلسلي مضمون التفرد حتى بعد حذف مرضى سابقين
    let seq = state.nextPatientSeq;
    while (state.patients.some((p) => p.patientId === `pat-${seq}`)) {
      seq += 1;
    }
    state.nextPatientSeq = seq + 1;

    const newPatient: PatientDto = {
      patientId: `pat-${seq}`,
      userId: `usr-${seq + 1000}`,
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phoneNumber: values.phoneNumber.trim(),
      dateOfBirth: values.dateOfBirth,
      age: calculateAge(values.dateOfBirth),
      gender: values.gender,
      bloodType: values.bloodType || undefined,
      address: values.address || undefined,
      profileStatus: values.profileStatus || "Active",
      latestRiskLevel: "Normal",
      examinationsCount: 0,
      createdAt: new Date().toISOString(),
    };

    state.patients = [newPatient, ...state.patients];
    pushNotification(
      "Patient Update",
      `New patient registered: ${newPatient.fullName} (${newPatient.patientId})`,
      `/doctor/patients/${newPatient.patientId}`,
    );
    persistState();
    return newPatient;
  },

  async updatePatient(
    patientId: string,
    values: PatientFormValues,
  ): Promise<PatientDto> {
    await sleep(180);
    const idx = state.patients.findIndex((p) => p.patientId === patientId);
    if (idx === -1) throw new Error("Patient record not found.");

    const updated: PatientDto = {
      ...state.patients[idx],
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phoneNumber: values.phoneNumber.trim(),
      dateOfBirth: values.dateOfBirth,
      age: calculateAge(values.dateOfBirth),
      gender: values.gender,
      bloodType: values.bloodType || undefined,
      address: values.address || undefined,
      profileStatus: values.profileStatus || state.patients[idx].profileStatus,
    };

    state.patients[idx] = updated;
    state.examinations = state.examinations.map((ex) =>
      ex.patientId === patientId
        ? {
            ...ex,
            patientName: updated.fullName,
            patientAge: updated.age,
            patientGender: updated.gender,
          }
        : ex,
    );
    pushNotification(
      "Patient Update",
      `Patient profile updated: ${updated.fullName} (${updated.patientId})`,
      `/doctor/patients/${updated.patientId}`,
    );
    persistState();
    return updated;
  },

  async deletePatient(patientId: string): Promise<void> {
    await sleep(180);
    const target = state.patients.find((p) => p.patientId === patientId);
    if (!target) throw new Error("Patient record not found.");
    state.patients = state.patients.filter((p) => p.patientId !== patientId);
    state.examinations = state.examinations.filter(
      (e) => e.patientId !== patientId,
    );
    pushNotification(
      "Patient Update",
      `Removed patient record: ${target.fullName} (${target.patientId})`,
      "/doctor/patients",
    );
    persistState();
  }
};
