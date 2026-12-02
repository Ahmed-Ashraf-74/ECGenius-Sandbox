import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clinicalRepository } from "../services/repositories/clinicalRepository";
import type {
  ConsultationThreadDto,
  ChatAttachmentDto,
} from "../types/ecg.types";

interface UseConsultationMutationsParams {
  role: "doctor" | "patient";
  activeThread: ConsultationThreadDto | null;
  currentPatientId: string | null;
  currentPatientName: string;
  currentPatientAge: number;
  guestSimulation: boolean;
  onMessageSent: () => void;
  onPaymentUnlocked: (unlocked: ConsultationThreadDto) => void;
  onThreadStarted: (thread: ConsultationThreadDto) => void;
}

export function useConsultationMutations({
  role,
  activeThread,
  currentPatientId,
  currentPatientName,
  currentPatientAge,
  guestSimulation,
  onMessageSent,
  onPaymentUnlocked,
  onThreadStarted,
}: UseConsultationMutationsParams) {
  const queryClient = useQueryClient();

  const sendMutation = useMutation({
    mutationFn: (payload: {
      text: string;
      attachedExamId?: string;
      attachment?: ChatAttachmentDto;
    }) => {
      if (!activeThread) throw new Error("No conversation selected");
      return clinicalRepository.sendConsultationMessage({
        threadId: activeThread.threadId,
        senderRole: role,
        senderName:
          role === "doctor"
            ? activeThread.doctorName || "Dr. Ahmed Ashraf"
            : activeThread.patientName,
        text: payload.text,
        attachedExamId: payload.attachedExamId,
        attachment: payload.attachment,
      });
    },
    onSuccess: () => {
      onMessageSent();
      queryClient.invalidateQueries({ queryKey: ["consultation-threads"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const payMutation = useMutation({
    mutationFn: (params: {
      thread: ConsultationThreadDto;
      paymentMethod: "card" | "wallet";
      referenceLast4: string;
    }) =>
      clinicalRepository.unlockConsultationPayment({
        threadId: params.thread.threadId,
        paymentMethod: params.paymentMethod,
        referenceLast4: params.referenceLast4,
      }),
    onSuccess: (unlocked) => {
      onPaymentUnlocked(unlocked);
      queryClient.invalidateQueries({ queryKey: ["consultation-threads"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const startNewThreadMutation = useMutation({
    mutationFn: (doctorId: string) =>
      clinicalRepository.startOrGetConsultationThread({
        patientId: guestSimulation ? null : currentPatientId,
        patientName: guestSimulation
          ? "Guest Visitor (No Primary Doctor)"
          : currentPatientName,
        patientAge: guestSimulation ? 39 : currentPatientAge,
        doctorId,
        isGuestUser: guestSimulation,
      }),
    onSuccess: (thread) => {
      onThreadStarted(thread);
      queryClient.invalidateQueries({ queryKey: ["consultation-threads"] });
    },
  });

  return {
    sendMutation,
    payMutation,
    startNewThreadMutation,
  };
}
