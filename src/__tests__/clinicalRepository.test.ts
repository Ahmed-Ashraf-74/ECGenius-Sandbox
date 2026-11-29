import { describe, it, expect, vi } from "vitest";

vi.stubEnv("VITE_USE_MOCK_API", "true");
const { clinicalRepository } = await import("../services/repositories/clinicalRepository");

describe("Repository Layer: Active clinicalRepository", () => {
  it("retrieves paginated patients and clinical examinations", async () => {
    const patientsRes = await clinicalRepository.getPatients({ page: 1, pageSize: 10 });
    expect(Array.isArray(patientsRes.items)).toBe(true);
    expect(patientsRes.items.length).toBeGreaterThan(0);

    const exams = await clinicalRepository.getExaminations();
    expect(exams.length).toBeGreaterThan(0);
    expect(exams[0].examinationId).toBeTruthy();
  });

  it("retrieves consultation threads and notifications through repository", async () => {
    const threads = await clinicalRepository.getConsultationThreads();
    expect(Array.isArray(threads)).toBe(true);

    const notifications = await clinicalRepository.getNotifications();
    expect(Array.isArray(notifications)).toBe(true);
  });
});
