import type { ConsultationThreadDto } from "../../types/ecg.types";
import { AVAILABLE_DOCTORS } from "../../mock/data/clinicalSeedData";
import { sleep, state, syncStateFromStorage, persistState, pushNotification } from "../../mock/store";

export const consultationsDomainService = {
  async getConsultationThreads(): Promise<ConsultationThreadDto[]> {
    syncStateFromStorage();
    await sleep(100);
    return [...state.threads].sort(
      (a, b) =>
        new Date(b.lastMessageAt).getTime() -
        new Date(a.lastMessageAt).getTime(),
    );
  },

  async startOrGetConsultationThread(payload: {
    patientId?: string | null;
    patientName: string;
    patientAge: number;
    doctorId: string;
    isGuestUser?: boolean;
  }): Promise<ConsultationThreadDto> {
    await sleep(140);
    syncStateFromStorage();
    const doc =
      AVAILABLE_DOCTORS.find((d) => d.doctorId === payload.doctorId) ||
      AVAILABLE_DOCTORS[0];

    const existing = state.threads.find(
      (t) =>
        t.doctorId === doc.doctorId &&
        (payload.patientId
          ? t.patientId === payload.patientId
          : t.patientName === payload.patientName),
    );
    if (existing) return existing;

    const isPrimary =
      !payload.isGuestUser &&
      Boolean(payload.patientId) &&
      doc.isPrimaryForCurrentPatient;
    const tier = isPrimary
      ? "PrimaryFree"
      : payload.isGuestUser || !payload.patientId
        ? "OneTimeGuestPaid"
        : "NewDoctorPaid";
    const feeEgp = isPrimary
      ? 0
      : payload.isGuestUser
        ? 300
        : doc.feeEgp || 250;

    const newThread: ConsultationThreadDto = {
      threadId: `thr-${Date.now()}`,
      patientId: payload.patientId || null,
      patientName: payload.patientName,
      patientAge: payload.patientAge,
      doctorId: doc.doctorId,
      doctorName: doc.fullName,
      doctorSpecialty: doc.specialty,
      tier,
      isPaid: isPrimary,
      feeEgp,
      status: isPrimary ? "Active" : "AwaitingPayment",
      unreadCount: 0, doctorUnreadCount: 0, patientUnreadCount: 1,
      lastMessageAt: new Date().toISOString(),
      messages: [],
    };

    state.threads = [newThread, ...state.threads];
    persistState();
    return newThread;
  },

  async unlockConsultationPayment(payload: {
    threadId: string;
    paymentMethod: "card" | "wallet";
    referenceLast4: string;
  }): Promise<ConsultationThreadDto> {
    await sleep(450);
    syncStateFromStorage();
    const idx = state.threads.findIndex((t) => t.threadId === payload.threadId);
    if (idx === -1) throw new Error("Consultation thread not found.");

    const current = state.threads[idx];
    const updated: ConsultationThreadDto = {
      ...current,
      isPaid: true,
      status: "Active",
      lastMessageAt: new Date().toISOString(),
      messages: [
        ...current.messages,
        {
          messageId: `msg-${Date.now()}`,
          senderRole: "patient",
          senderName: current.patientName,
          text: `✅ Paid consultation unlocked (${current.feeEgp} EGP via ${
            payload.paymentMethod === "card"
              ? `Card •••• ${payload.referenceLast4}`
              : `Mobile Wallet (${payload.referenceLast4})`
          }). Ready for specialist review.`,
          sentAt: new Date().toISOString(),
        },
      ],
    };

    state.threads[idx] = updated;
    pushNotification(
      "New Exam Arrival",
      `Paid consultation unlocked by ${current.patientName} (${current.feeEgp} EGP)`,
      "/doctor/consultations",
    );
    persistState();
    return updated;
  },

  async markConsultationThreadRead(
    threadId: string,
    readerRole: "doctor" | "patient",
  ): Promise<void> {
    syncStateFromStorage();
    const idx = state.threads.findIndex((t) => t.threadId === threadId);
    if (idx === -1) return;
    const thread = state.threads[idx];
    state.threads[idx] = {
      ...thread,
      unreadCount: readerRole === "doctor" ? 0 : thread.unreadCount,
      doctorUnreadCount:
        readerRole === "doctor" ? 0 : (thread.doctorUnreadCount ?? 0),
      patientUnreadCount:
        readerRole === "patient" ? 0 : (thread.patientUnreadCount ?? 0),
    };
    persistState();
  },

  async sendConsultationMessage(payload: {
    threadId: string;
    senderRole: "patient" | "doctor";
    senderName: string;
    text: string;
    attachedExamId?: string;
    attachment?: {
      fileName: string;
      fileSizeLabel: string;
      fileCategory: "image" | "pdf" | "wfdb" | "other";
      previewUrl?: string;
    };
  }): Promise<ConsultationThreadDto> {
    await sleep(110);
    syncStateFromStorage();
    const idx = state.threads.findIndex((t) => t.threadId === payload.threadId);
    if (idx === -1) throw new Error("Consultation thread not found.");

    const thread = state.threads[idx];
    if (!thread.isPaid && thread.feeEgp > 0) {
      throw new Error("Please complete the consultation fee payment first.");
    }

    const updated: ConsultationThreadDto = {
      ...thread,
      unreadCount: payload.senderRole === "patient" ? (thread.unreadCount ?? 0) + 1 : 0, doctorUnreadCount: payload.senderRole === "patient" ? (thread.doctorUnreadCount ?? thread.unreadCount ?? 0) + 1 : 0, patientUnreadCount: payload.senderRole === "doctor" ? (thread.patientUnreadCount ?? 0) + 1 : 0,
      lastMessageAt: new Date().toISOString(),
      messages: [
        ...thread.messages,
        {
          messageId: `msg-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          senderRole: payload.senderRole,
          senderName: payload.senderName,
          text: payload.text,
          sentAt: new Date().toISOString(),
          attachedExamId: payload.attachedExamId,
          attachment: payload.attachment,
        },
      ],
    };

    state.threads[idx] = updated;
    if (payload.senderRole === "patient") {
      pushNotification(
        "New Exam Arrival",
        `New consultation message from ${thread.patientName}`,
        "/doctor/consultations",
      );
    }
    persistState();
    return updated;
  }
};
