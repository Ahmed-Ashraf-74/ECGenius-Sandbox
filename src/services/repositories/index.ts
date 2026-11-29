import type { IClinicalRepository } from "./IClinicalRepository";
import { MockClinicalRepository } from "./MockClinicalRepository";
import { HttpClinicalRepository } from "./HttpClinicalRepository";

const useMock = import.meta.env.VITE_USE_MOCK !== "false";

export const clinicalRepository: IClinicalRepository = useMock
  ? new MockClinicalRepository()
  : new HttpClinicalRepository();

export type { IClinicalRepository };
