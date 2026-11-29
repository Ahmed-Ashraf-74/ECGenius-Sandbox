import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { clinicalRepository } from "../services/repositories/clinicalRepository";
import { queryKeys } from "../lib/queryKeys";

export function useExaminations() {
  return useQuery({
    queryKey: queryKeys.examinations.all,
    queryFn: () => clinicalRepository.getExaminations(),
  });
}

export function useExamination(examinationId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.examinations.detail(examinationId || ""),
    queryFn: () => clinicalRepository.getExaminationById(examinationId!),
    enabled: Boolean(examinationId),
  });
}

export function useCreateExamination() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: clinicalRepository.createExamination,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.examinations.all });
      qc.invalidateQueries({
        queryKey: queryKeys.patients.detail(vars.patientId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.patients.all });
      qc.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

export function useSubmitDoctorReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: clinicalRepository.submitDoctorReview,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.examinations.all });
      qc.invalidateQueries({
        queryKey: queryKeys.examinations.detail(vars.examinationId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}
