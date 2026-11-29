import type {
  PatientDto,
  ExaminationDto,
  ConsultationThreadDto,
} from "../types/ecg.types";

import {
  INITIAL_PATIENTS,
  INITIAL_EXAMINATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_THREADS,
  type ClinicalNotificationDto,
} from "./data/clinicalSeedData";

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const STORAGE_KEY = "ecgenius_clinical_store_v4";

export function calculateAge(dob: string): number {
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return 45;
  const diff = Date.now() - birth.getTime();
  return Math.max(1, Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)));
}


export interface PersistedClinicalState {
  patients: PatientDto[];
  examinations: ExaminationDto[];
  notifications: ClinicalNotificationDto[];
  threads: ConsultationThreadDto[];
  nextPatientSeq: number;
  nextExamSeq: number;
}

export function loadState(): PersistedClinicalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedClinicalState;
      if (
        Array.isArray(parsed.patients) &&
        Array.isArray(parsed.examinations)
      ) {
        return {
          patients: parsed.patients,
          examinations: parsed.examinations,
          notifications: parsed.notifications || INITIAL_NOTIFICATIONS,
          threads: parsed.threads || INITIAL_THREADS,
          nextPatientSeq: Math.max(1005, parsed.nextPatientSeq || 1005),
          nextExamSeq: Math.max(5006, parsed.nextExamSeq || 5006),
        };
      }
    }
  } catch {
    // fallback to defaults
  }
  return {
    patients: [...INITIAL_PATIENTS],
    examinations: [...INITIAL_EXAMINATIONS],
    notifications: [...INITIAL_NOTIFICATIONS],
    threads: [...INITIAL_THREADS],
    nextPatientSeq: 1005,
    nextExamSeq: 5006,
  };
}

export const state: PersistedClinicalState = loadState();
export function syncStateFromStorage() {
  const latest = loadState();
  state.patients = latest.patients;
  state.examinations = latest.examinations;
  state.notifications = latest.notifications;
  state.threads = latest.threads;
  state.nextPatientSeq = latest.nextPatientSeq;
  state.nextExamSeq = latest.nextExamSeq;
}

export function persistState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function pushNotification(
  category: ClinicalNotificationDto["category"],
  title: string,
  to: string,
) {
  const item: ClinicalNotificationDto = {
    id: `ntf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    category,
    title,
    createdAt: new Date().toISOString(),
    to,
    read: false,
  };
  state.notifications = [item, ...state.notifications].slice(0, 40);
}

