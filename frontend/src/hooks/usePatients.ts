import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { clinicalRepository } from "../services/repositories/clinicalRepository";
import { queryKeys } from "../lib/queryKeys";
import type { PatientFormValues } from "../schemas/patient.schema";

export function usePatients(params: Parameters<typeof clinicalRepository.getPatients>[0]) {
  return useQuery({
    queryKey: queryKeys.patients.list(params as Record<string, unknown>),
    queryFn: () => clinicalRepository.getPatients(params),
  });
}

export function usePatient(patientId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.patients.detail(patientId || ""),
    queryFn: () => clinicalRepository.getPatientById(patientId!),
    enabled: Boolean(patientId),
  });
}

export function useCreatePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: PatientFormValues) =>
      clinicalRepository.createPatient(values),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.patients.all });
    },
  });
}

export function useUpdatePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      patientId,
      values,
    }: {
      patientId: string;
      values: PatientFormValues;
    }) => clinicalRepository.updatePatient(patientId, values),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.patients.all });
      qc.invalidateQueries({
        queryKey: queryKeys.patients.detail(vars.patientId),
      });
    },
  });
}

export function useDeletePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patientId: string) =>
      clinicalRepository.deletePatient(patientId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.patients.all });
      qc.invalidateQueries({ queryKey: queryKeys.examinations.all });
    },
  });
}
