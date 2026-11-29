import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { clinicalRepository } from "../services/repositories/clinicalRepository";
import { queryKeys } from "../lib/queryKeys";
import type { ConsultationThreadDto } from "../types/ecg.types";

export function getThreadUnreadCount(
  thread: ConsultationThreadDto,
  role: "doctor" | "patient",
): number {
  return role === "doctor"
    ? (thread.doctorUnreadCount ?? thread.unreadCount ?? 0)
    : (thread.patientUnreadCount ?? 0);
}

export function useConsultationThreads() {
  const qc = useQueryClient();

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key.includes("ecgenius_clinical")) {
        qc.invalidateQueries({ queryKey: queryKeys.consultations.all });
        qc.invalidateQueries({ queryKey: queryKeys.notifications.all });
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [qc]);

  return useQuery({
    queryKey: queryKeys.consultations.all,
    queryFn: () => clinicalRepository.getConsultationThreads(),
  });
}

export function useStartConsultation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: clinicalRepository.startOrGetConsultationThread,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.consultations.all });
    },
  });
}

export function useUnlockConsultation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: clinicalRepository.unlockConsultationPayment,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.consultations.all });
      qc.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

export function useSendConsultationMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: clinicalRepository.sendConsultationMessage,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.consultations.all });
      qc.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

export function useMarkThreadRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      threadId,
      readerRole,
    }: {
      threadId: string;
      readerRole: "doctor" | "patient";
    }) => clinicalRepository.markConsultationThreadRead(threadId, readerRole),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.consultations.all });
    },
  });
}
