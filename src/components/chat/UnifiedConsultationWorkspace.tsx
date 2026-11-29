import { useState, useReducer, useEffect, useRef, type FormEvent } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getThreadUnreadCount } from "../../hooks/useConsultations";
import {
  CheckCircle2,
  UserCheck,
  Sparkles,
} from "lucide-react";
import ThreadSidebarList, { type ThreadFilterTab } from "./ThreadSidebarList";
import ChatMessageFeed from "./ChatMessageFeed";
import ChatComposerBar from "./ChatComposerBar";
import DoctorPickerModal from "./DoctorPickerModal";
import ConsultationPaymentModal from "./ConsultationPaymentModal";
import { clinicalRepository } from "../../services/repositories/clinicalRepository";
import type {
  ConsultationThreadDto,
  ChatAttachmentDto,
} from "../../types/ecg.types";

function classifyFile(file: File): ChatAttachmentDto["fileCategory"] {
  const name = file.name.toLowerCase();
  if (file.type.startsWith("image/") || /\.(png|jpg|jpeg|webp)$/.test(name)) {
    return "image";
  }
  if (file.type === "application/pdf" || name.endsWith(".pdf")) {
    return "pdf";
  }
  if (/\.(dat|hea|csv|wfdb|json)$/.test(name)) {
    return "wfdb";
  }
  return "other";
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}


interface ChatFilterState {
  selectedThreadId: string | null;
  searchOpen: boolean;
  search: string;
  inChatSearchOpen: boolean;
  inChatQuery: string;
  filterTab: ThreadFilterTab;
  starredIds: string[];
}

type ChatFilterAction =
  | { type: "SELECT_THREAD"; threadId: string | null }
  | { type: "SET_SEARCH_OPEN"; open: boolean }
  | { type: "SET_SEARCH"; search: string }
  | { type: "SET_IN_CHAT_SEARCH_OPEN"; open: boolean }
  | { type: "SET_IN_CHAT_QUERY"; query: string }
  | { type: "SET_FILTER_TAB"; tab: ThreadFilterTab }
  | { type: "TOGGLE_STAR"; threadId: string };

function chatFilterReducer(state: ChatFilterState, action: ChatFilterAction): ChatFilterState {
  switch (action.type) {
    case "SELECT_THREAD":
      return { ...state, selectedThreadId: action.threadId };
    case "SET_SEARCH_OPEN":
      return { ...state, searchOpen: action.open };
    case "SET_SEARCH":
      return { ...state, search: action.search };
    case "SET_IN_CHAT_SEARCH_OPEN":
      return { ...state, inChatSearchOpen: action.open };
    case "SET_IN_CHAT_QUERY":
      return { ...state, inChatQuery: action.query };
    case "SET_FILTER_TAB":
      return { ...state, filterTab: action.tab };
    case "TOGGLE_STAR":
      return {
        ...state,
        starredIds: state.starredIds.includes(action.threadId)
          ? state.starredIds.filter((id) => id !== action.threadId)
          : [...state.starredIds, action.threadId],
      };
  }
}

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
  const queryClient = useQueryClient();
  const [filterState, dispatchFilter] = useReducer(chatFilterReducer, {
    selectedThreadId: null,
    searchOpen: false,
    search: "",
    inChatSearchOpen: false,
    inChatQuery: "",
    filterTab: "all",
    starredIds: ["thr-301"],
  });
  const {
    selectedThreadId,
    searchOpen,
    search,
    inChatSearchOpen,
    inChatQuery,
    filterTab,
    starredIds,
  } = filterState;
  const setSelectedThreadId = (threadId: string | null) =>
    dispatchFilter({ type: "SELECT_THREAD", threadId });
  const setSearchOpen = (val: boolean | ((prev: boolean) => boolean)) =>
    dispatchFilter({
      type: "SET_SEARCH_OPEN",
      open: typeof val === "function" ? val(filterState.searchOpen) : val,
    });
  const setSearch = (value: string) => dispatchFilter({ type: "SET_SEARCH", search: value });
  const setInChatSearchOpen = (val: boolean | ((prev: boolean) => boolean)) =>
    dispatchFilter({
      type: "SET_IN_CHAT_SEARCH_OPEN",
      open: typeof val === "function" ? val(filterState.inChatSearchOpen) : val,
    });
  const setInChatQuery = (query: string) =>
    dispatchFilter({ type: "SET_IN_CHAT_QUERY", query });
  const setFilterTab = (tab: ThreadFilterTab) =>
    dispatchFilter({ type: "SET_FILTER_TAB", tab });

  const [messageText, setMessageText] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [pendingAttachment, setPendingAttachment] =
    useState<ChatAttachmentDto | null>(null);
  const [attachedExamId, setAttachedExamId] = useState<string>("");

  const [guestSimulation, setGuestSimulation] = useState(isGuestUser);
  const [newConsultOpen, setNewConsultOpen] = useState(false);
  const [paymentModalThread, setPaymentModalThread] =
    useState<ConsultationThreadDto | null>(null);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const { data: threads = [], isLoading } = useQuery({
    queryKey: ["consultation-threads"],
    queryFn: () => clinicalRepository.getConsultationThreads(),
    refetchInterval: 12000,
  });

  const { data: examinations = [] } = useQuery({
    queryKey: ["examinations"],
    queryFn: () => clinicalRepository.getExaminations(),
  });

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "ecgenius_clinical_store_v4") {
        queryClient.invalidateQueries({ queryKey: ["consultation-threads"] });
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [queryClient]);

  const activeThread =
    threads.find((t) => t.threadId === selectedThreadId) || null;

  // ØªØµÙÙŠØ± Ø¹Ø¯Ø§Ø¯ Ø§Ù„Ø±Ø³Ø§Ø¦Ù„ ØºÙŠØ± Ø§Ù„Ù…Ù‚Ø±ÙˆØ¡Ø© Ù„Ù„Ø·Ø±Ù Ø§Ù„Ù„ÙŠ ÙØªØ­ Ø§Ù„Ø´Ø§Øª
  useEffect(() => {
    if (!selectedThreadId || !activeThread) return;
    const myUnread =
      role === "doctor"
        ? (activeThread.doctorUnreadCount ?? activeThread.unreadCount ?? 0)
        : (activeThread.patientUnreadCount ?? 0);

    if (myUnread > 0) {
      clinicalRepository
        .markConsultationThreadRead(selectedThreadId, role)
        .then(() => {
          queryClient.invalidateQueries({ queryKey: ["consultation-threads"] });
        });
    }
  }, [selectedThreadId, role, activeThread, queryClient]);

  const sendMutation = useMutation({
    mutationFn: () => {
      if (!activeThread) throw new Error("No conversation selected");
      return clinicalRepository.sendConsultationMessage({
        threadId: activeThread.threadId,
        senderRole: role,
        senderName:
          role === "doctor"
            ? activeThread.doctorName || "Dr. Ahmed Ashraf"
            : activeThread.patientName,
        text: messageText.trim(),
        attachedExamId: attachedExamId || undefined,
        attachment: pendingAttachment || undefined,
      });
    },
    onSuccess: () => {
      setMessageText("");
      setPendingAttachment(null);
      setAttachedExamId("");
      setEmojiOpen(false);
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
      setPaymentModalThread(null);
      setSelectedThreadId(unlocked.threadId);
      setBannerMsg(
        `Payment confirmed (${unlocked.feeEgp} EGP). Consultation session is now unlocked!`,
      );
      setTimeout(() => setBannerMsg(null), 4500);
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
      setNewConsultOpen(false);
      setSelectedThreadId(thread.threadId);
      queryClient.invalidateQueries({ queryKey: ["consultation-threads"] });
      if (!thread.isPaid && thread.feeEgp > 0) {
        setPaymentModalThread(thread);
      }
    },
  });

  const toggleStar = (threadId: string) => {
    dispatchFilter({ type: "TOGGLE_STAR", threadId });
  };

  const filteredThreads = threads.filter((t) => {
    const q = search.trim().toLowerCase();
    const targetName =
      role === "doctor" ? t.patientName : t.doctorName || "Cardiologist";
    const myUnread =
      getThreadUnreadCount(t, role);

    const matchSearch =
      !q ||
      targetName.toLowerCase().includes(q) ||
      t.messages.some((m) => m.text.toLowerCase().includes(q));
    const matchTab =
      filterTab === "all"
        ? true
        : filterTab === "unread"
          ? myUnread > 0
          : filterTab === "starred"
            ? starredIds.includes(t.threadId)
            : t.tier !== "PrimaryFree";
    return matchSearch && matchTab;
  });

  const visibleMessages = activeThread
    ? inChatQuery.trim()
      ? activeThread.messages.filter((m) =>
          m.text.toLowerCase().includes(inChatQuery.trim().toLowerCase()),
        )
      : activeThread.messages
    : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread?.messages.length]);

  const handleFilePicked = (file?: File) => {
    if (!file) return;
    const category = classifyFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPendingAttachment({
        fileName: file.name,
        fileSizeLabel: formatFileSize(file.size),
        fileCategory: category,
        previewUrl:
          category === "image" && typeof reader.result === "string"
            ? reader.result
            : undefined,
      });
    };
    if (category === "image") {
      reader.readAsDataURL(file);
    } else {
      setPendingAttachment({
        fileName: file.name,
        fileSizeLabel: formatFileSize(file.size),
        fileCategory: category,
      });
    }
  };

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread) return;
    if (!messageText.trim() && !pendingAttachment && !attachedExamId) return;
    sendMutation.mutate();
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
        <div className="rounded-3xl bg-white border border-slate-200/80 px-5 py-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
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
            className="btn-landing-gradient px-4 py-2 rounded-full text-xs font-extrabold text-white inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-200" />
            Choose Cardiologist (Ratings & Fees)
          </button>
        </div>
      )}

      <div className="rounded-[2rem] bg-white border border-slate-200/80 shadow-xs overflow-hidden grid lg:grid-cols-12 min-h-[660px]">
        {/* Ø§Ù„Ø¹Ù…ÙˆØ¯ Ø§Ù„Ø£ÙŠØ³Ø±: Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„Ø±Ø³Ø§Ø¦Ù„ */}
        <ThreadSidebarList
          role={role}
          threads={filteredThreads}
          selectedThreadId={selectedThreadId}
          isLoading={isLoading}
          searchOpen={searchOpen}
          search={search}
          filterTab={filterTab}
          starredIds={starredIds}
          onToggleSearch={() => {
            setSearchOpen((prev) => !prev);
            if (searchOpen) setSearch("");
          }}
          onSearchChange={setSearch}
          onFilterTabChange={setFilterTab}
          onOpenNewConsult={() => setNewConsultOpen(true)}
          onSelectThread={setSelectedThreadId}
          onToggleStar={toggleStar}
        />

        <div className="lg:col-span-8 flex flex-col bg-[#fafcff]">
          <ChatMessageFeed
            role={role}
            activeThread={activeThread}
            visibleMessages={visibleMessages}
            inChatSearchOpen={inChatSearchOpen}
            inChatQuery={inChatQuery}
            messagesEndRef={messagesEndRef}
            onVideoClick={() => {
              setBannerMsg("Tele-cardiology video room link ready inside chat.");
              setTimeout(() => setBannerMsg(null), 3000);
            }}
            onVoiceClick={() => {
              setBannerMsg("Voice consultation line connected.");
              setTimeout(() => setBannerMsg(null), 3000);
            }}
            onToggleInChatSearch={() => {
              setInChatSearchOpen((v) => !v);
              if (inChatSearchOpen) setInChatQuery("");
            }}
            onInChatQueryChange={setInChatQuery}
            onCloseInChatSearch={() => {
              setInChatSearchOpen(false);
              setInChatQuery("");
            }}
            onOpenPaymentModal={setPaymentModalThread}
          />
          {activeThread && (activeThread.isPaid || activeThread.feeEgp === 0) && (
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
              onClearAttachment={() => {
                setPendingAttachment(null);
                setAttachedExamId("");
              }}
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

