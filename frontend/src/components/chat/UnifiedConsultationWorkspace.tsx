import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, UserCheck, Sparkles } from "lucide-react";
import ThreadSidebarList from "./ThreadSidebarList";
import ChatMessageFeed from "./ChatMessageFeed";
import ChatComposerBar from "./ChatComposerBar";
import DoctorPickerModal from "./DoctorPickerModal";
import ConsultationPaymentModal from "./ConsultationPaymentModal";
import { useConsultationThreads } from "../../hooks/useConsultationThreads";
import { useConsultationMutations } from "../../hooks/useConsultationMutations";
import { useChatAttachments } from "../../hooks/useChatAttachments";
import { clinicalRepository } from "../../services/repositories/clinicalRepository";
import type { ConsultationThreadDto } from "../../types/ecg.types";

interface UnifiedConsultationWorkspaceProps {
  role: "doctor" | "patient";
  currentPatientId?: string | null;
  currentPatientName?: string;
  currentPatientAge?: number;
  isGuestUser?: boolean;
}

export default function UnifiedConsultationWorkspace({
  role,
  currentPatientId = "pat-1001",
  currentPatientName = "Mahmoud Abdel-Rahman",
  currentPatientAge = 58,
  isGuestUser = false,
}: UnifiedConsultationWorkspaceProps) {
  const [messageText, setMessageText] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [guestSimulation, setGuestSimulation] = useState(isGuestUser);
  const [newConsultOpen, setNewConsultOpen] = useState(false);
  const [paymentModalThread, setPaymentModalThread] =
    useState<ConsultationThreadDto | null>(null);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const showTimedBanner = (msg: string, ms = 3500) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(null), ms);
  };

  const {
    filteredThreads,
    activeThread,
    selectedThreadId,
    setSelectedThreadId,
    isLoading,
    searchOpen,
    search,
    setSearch,
    toggleSearch,
    filterTab,
    setFilterTab,
    starredIds,
    toggleStar,
  } = useConsultationThreads(role);

  const {
    pendingAttachment,
    attachedExamId,
    setAttachedExamId,
    fileInputRef,
    handleFilePicked,
    clearAttachments,
  } = useChatAttachments();

  const { data: examinations = [] } = useQuery({
    queryKey: ["examinations"],
    queryFn: () => clinicalRepository.getExaminations(),
  });

  const { sendMutation, payMutation, startNewThreadMutation } =
    useConsultationMutations({
      role,
      activeThread,
      currentPatientId,
      currentPatientName,
      currentPatientAge,
      guestSimulation,
      onMessageSent: () => {
        setMessageText("");
        clearAttachments();
        setEmojiOpen(false);
      },
      onPaymentUnlocked: (unlocked) => {
        setPaymentModalThread(null);
        setSelectedThreadId(unlocked.threadId);
        showTimedBanner(
          `Payment confirmed (${unlocked.feeEgp} EGP). Consultation session is now unlocked!`,
          4500,
        );
      },
      onThreadStarted: (thread) => {
        setNewConsultOpen(false);
        setSelectedThreadId(thread.threadId);
        if (!thread.isPaid && thread.feeEgp > 0) {
          setPaymentModalThread(thread);
        }
      },
    });

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread) return;
    if (!messageText.trim() && !pendingAttachment && !attachedExamId) return;
    sendMutation.mutate({
      text: messageText.trim(),
      attachedExamId: attachedExamId || undefined,
      attachment: pendingAttachment || undefined,
    });
  };

  const patientExams = activeThread?.patientId
    ? examinations.filter((e) => e.patientId === activeThread.patientId)
    : examinations.slice(0, 3);

  return (
    <div className="space-y-4 max-w-7xl mx-auto animate-dash-card">
      {bannerMsg && (
        <div className="rounded-2xl bg-emerald-600 text-white px-5 py-3 shadow-md flex items-center gap-2 text-xs sm:text-sm font-bold">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{bannerMsg}</span>
        </div>
      )}

      {role === "patient" && (
        <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 px-3.5 sm:px-5 py-3 sm:py-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className={`px-3 py-1 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 ${
                guestSimulation
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              {guestSimulation
                ? "Guest Mode (No Primary Doctor • Paid Consultations)"
                : "Registered Patient • Primary Doctor Free"}
            </span>
            <button
              type="button"
              onClick={() => setGuestSimulation((g) => !g)}
              className="text-xs font-bold text-[var(--color-brand-blue)] hover:underline cursor-pointer"
            >
              Switch to {guestSimulation ? "Registered Patient" : "Guest User"}{" "}
              Mode
            </button>
          </div>

          <button
            type="button"
            onClick={() => setNewConsultOpen(true)}
            className="btn-landing-gradient px-3.5 sm:px-4 py-2 rounded-full text-xs font-extrabold text-white inline-flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer w-full sm:w-auto"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-200" />
            Choose Cardiologist (Ratings & Fees)
          </button>
        </div>
      )}

      <div className="rounded-2xl sm:rounded-[2rem] bg-white border border-slate-200/80 shadow-xs overflow-hidden grid lg:grid-cols-12 min-h-[540px] lg:min-h-[660px]">
        <ThreadSidebarList
          role={role}
          threads={filteredThreads}
          selectedThreadId={selectedThreadId}
          isLoading={isLoading}
          searchOpen={searchOpen}
          search={search}
          filterTab={filterTab}
          starredIds={starredIds}
          onToggleSearch={toggleSearch}
          onSearchChange={setSearch}
          onFilterTabChange={setFilterTab}
          onOpenNewConsult={() => setNewConsultOpen(true)}
          onSelectThread={setSelectedThreadId}
          onToggleStar={toggleStar}
        />

        <div
          className={`${selectedThreadId ? "flex" : "hidden lg:flex"} lg:col-span-8 flex-col bg-[var(--color-surface-chat)] min-w-0`}
        >
          <ChatMessageFeed
            role={role}
            activeThread={activeThread}
            onVideoClick={() =>
              showTimedBanner(
                "Tele-cardiology video room link ready inside chat.",
                3000,
              )
            }
            onVoiceClick={() =>
              showTimedBanner("Voice consultation line connected.", 3000)
            }
            onBackToThreads={() => setSelectedThreadId(null)}
            onOpenPaymentModal={setPaymentModalThread}
          />
          {activeThread &&
            (activeThread.isPaid || activeThread.feeEgp === 0) && (
              <ChatComposerBar
                messageText={messageText}
                emojiOpen={emojiOpen}
                pendingAttachment={pendingAttachment}
                attachedExamId={attachedExamId}
                patientExams={patientExams}
                isSending={sendMutation.isPending}
                fileInputRef={fileInputRef}
                onMessageChange={setMessageText}
                onToggleEmoji={() => setEmojiOpen((v) => !v)}
                onFilePicked={handleFilePicked}
                onClearAttachment={clearAttachments}
                onSelectAttachedExam={setAttachedExamId}
                onSend={handleSend}
              />
            )}
        </div>
      </div>

      <DoctorPickerModal
        isOpen={newConsultOpen}
        guestSimulation={guestSimulation}
        isSubmitting={startNewThreadMutation.isPending}
        onClose={() => setNewConsultOpen(false)}
        onSelectDoctor={(doctorId) => startNewThreadMutation.mutate(doctorId)}
      />

      <ConsultationPaymentModal
        thread={paymentModalThread}
        isPending={payMutation.isPending}
        onClose={() => setPaymentModalThread(null)}
        onConfirmPayment={(params) => payMutation.mutate(params)}
      />
    </div>
  );
}
