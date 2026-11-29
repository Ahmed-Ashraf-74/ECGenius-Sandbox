export const queryKeys = {
  patients: {
    all: ["patients"] as const,
    list: (params: Record<string, unknown>) => ["patients", "list", params] as const,
    detail: (patientId: string) => ["patients", "detail", patientId] as const,
  },
  examinations: {
    all: ["examinations"] as const,
    detail: (examinationId: string) => ["examinations", "detail", examinationId] as const,
  },
  notifications: {
    all: ["notifications"] as const,
  },
  consultations: {
    all: ["consultation-threads"] as const,
  },
};
