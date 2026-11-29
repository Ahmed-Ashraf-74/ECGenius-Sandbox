import { describe, it, expect } from "vitest";
import { MockClinicalRepository } from "../services/repositories/MockClinicalRepository";

describe("Repository Pattern: MockClinicalRepository", () => {
  const repo = new MockClinicalRepository();

  it("retrieves seeded patients and examinations", async () => {
    const patients = await repo.getPatients();
    expect(patients.length).toBeGreaterThan(0);

    const exams = await repo.getExaminations();
    expect(exams.length).toBeGreaterThan(0);
    expect(exams[0].examinationId).toBeTruthy();
  });

  it("retrieves consultation threads and notifications", async () => {
    const threads = await repo.getThreads("doctor");
    expect(Array.isArray(threads)).toBe(true);

    const notifications = await repo.getNotifications("doctor");
    expect(Array.isArray(notifications)).toBe(true);
  });
});
