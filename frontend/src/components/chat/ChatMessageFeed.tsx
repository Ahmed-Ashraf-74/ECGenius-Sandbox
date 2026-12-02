import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  CreditCard,
  FileHeart,
  FileText,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Phone,
  Search,
  Video,
} from "lucide-react";
import Button from "../common/Button";
import PatientAvatar from "../common/PatientAvatar";
import type { ConsultationThreadDto } from "../../types/ecg.types";

interface ChatMessageFeedProps {
  role: "doctor" | "patient";
  activeThread: ConsultationThreadDto | null;
  onVideoClick: () => void;
  onVoiceClick: () => void;
  onBackToThreads?: () => void;
  onOpenPaymentModal: (thread: ConsultationThreadDto) => void;
}

export default function ChatMessageFeed({
  role,
  activeThread,
  onVideoClick,
  onVoiceClick,
  onBackToThreads,
  onOpenPaymentModal,
}: ChatMessageFeedProps) {
  const [inChatSearchOpen, setInChatSearchOpen] = useState(false);
  const [inChatQuery, setInChatQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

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

  if (!activeThread) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-3 bg-white">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-sky-100 to-[var(--color-brand-tint)] text-[var(--color-brand-blue)] flex items-center justify-center shadow-2xs">
          <MessageSquare className="w-8 h-8" />
        </div>
        <h3 className="text-base font-extrabold text-[var(--color-brand-navy)]">
          No conversation selected
        </h3>
        <p className="text-xs text-slate-400 max-w-xs">
          You can view your conversation in the side bar or start a new
          specialist consultation.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="px-3.5 sm:px-6 py-3 sm:py-4 bg-white border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 w-full sm:w-auto">
          {onBackToThreads && (
            <button
              type="button"
              onClick={onBackToThreads}
              className="lg:hidden p-2 -ml-1 rounded-full hover:bg-slate-100 text-[var(--color-brand-navy)] transition cursor-pointer shrink-0"
              title="Back to messages"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="relative shrink-0">
            <PatientAvatar
              name={
                role === "doctor"
                  ? activeThread.patientName
                  : activeThread.doctorName || "Dr. Ahmed Ashraf"
              }
              gender="Male"
              size="md"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <h3 className="text-sm font-extrabold text-[var(--color-brand-navy)] truncate max-w-full">
                {role === "doctor"
                  ? activeThread.patientName
                  : activeThread.doctorName || "Dr. Ahmed Ashraf"}
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  activeThread.tier === "PrimaryFree"
                    ? "bg-emerald-50 text-emerald-700"
                    : activeThread.isPaid
                      ? "bg-sky-50 text-[var(--color-brand-blue)]"
                      : "bg-amber-50 text-amber-700"
                }`}
              >
                {activeThread.tier === "PrimaryFree"
                  ? "Primary Doctor • Free"
                  : activeThread.isPaid
                    ? `Unlocked (${activeThread.feeEgp} EGP)`
                    : `Fee Required (${activeThread.feeEgp} EGP)`}
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-slate-400 truncate">
              {role === "doctor"
                ? `${activeThread.patientAge} yrs • ${
                    activeThread.patientId || "Guest Visitor"
                  }`
                : activeThread.doctorSpecialty || "Consultant Cardiologist"}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 text-slate-400 shrink-0">
          <span className="sm:hidden text-[11px] text-slate-400 truncate">
            {role === "doctor"
              ? `${activeThread.patientAge} yrs • ${activeThread.patientId || "Guest"}`
              : activeThread.doctorSpecialty || "Cardiologist"}
          </span>
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onVideoClick}
              className="w-9 h-9 rounded-full hover:bg-slate-100 hover:text-[var(--color-brand-blue)] flex items-center justify-center transition cursor-pointer"
              title="Video Consultation"
            >
              <Video className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onVoiceClick}
              className="w-9 h-9 rounded-full hover:bg-slate-100 hover:text-[var(--color-brand-blue)] flex items-center justify-center transition cursor-pointer"
              title="Voice Call"
            >
              <Phone className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setInChatSearchOpen((v) => !v);
                if (inChatSearchOpen) setInChatQuery("");
              }}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer ${
                inChatSearchOpen
                  ? "bg-[var(--color-brand-tint)] text-[var(--color-brand-blue)]"
                  : "hover:bg-slate-100 hover:text-[var(--color-brand-blue)]"
              }`}
              title="Search inside messages"
            >
              <Search className="w-4 h-4" />
            </button>
            {role === "doctor" && activeThread.patientId && (
              <Link
                to={`/doctor/patients/${activeThread.patientId}`}
                className="ml-1 px-3 py-1.5 rounded-full bg-[var(--color-brand-tint)] text-[var(--color-brand-navy)] hover:bg-sky-100 text-xs font-bold inline-flex items-center gap-1 transition"
                title="Open Patient Medical Record"
              >
                <FileHeart className="w-3.5 h-3.5 text-[var(--color-brand-blue)]" />
                Record
              </Link>
            )}
          </div>
        </div>
      </div>

      {inChatSearchOpen && (
        <div className="px-6 py-2.5 bg-white border-b border-slate-100 flex items-center gap-2">
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            value={inChatQuery}
            onChange={(e) => setInChatQuery(e.target.value)}
            placeholder="Find text in this conversation..."
            autoFocus
            className="flex-1 text-xs text-[var(--color-brand-navy)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              setInChatSearchOpen(false);
              setInChatQuery("");
            }}
            className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {!activeThread.isPaid && activeThread.feeEgp > 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="max-w-md rounded-3xl bg-white border border-sky-200 p-7 shadow-sm space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <span className="px-3 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-extrabold">
                {activeThread.tier === "OneTimeGuestPaid"
                  ? "Guest User • One-Time Consultation"
                  : "External Cardiologist Consultation"}
              </span>
              <h4 className="text-lg font-extrabold text-[var(--color-brand-navy)] pt-1">
                Unlock Specialist Consultation
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                {activeThread.tier === "OneTimeGuestPaid"
                  ? "You are consulting without an assigned primary doctor. Complete the consultation payment to unlock live chat and ECG file uploads."
                  : "This cardiologist is outside your primary care plan. Pay the consultation fee to unlock direct messaging and 12-lead ECG review."}
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--color-brand-tint)] p-4 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">
                Session Fee
              </span>
              <span className="text-xl font-black text-[var(--color-brand-navy)]">
                {activeThread.feeEgp} EGP
              </span>
            </div>

            {role === "patient" ? (
              <Button
                type="button"
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => onOpenPaymentModal(activeThread)}
              >
                <CreditCard className="w-4 h-4 text-sky-200" />
                Pay {activeThread.feeEgp} EGP & Open Chat
              </Button>
            ) : (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-xs font-semibold text-amber-800">
                Waiting for patient to complete the {activeThread.feeEgp} EGP
                payment.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-3.5 sm:space-y-4">
          {visibleMessages.length === 0 ? (
            <div className="text-center py-14 space-y-1">
              <p className="text-xs font-extrabold text-[var(--color-brand-navy)]">
                Consultation Channel Active
              </p>
              <p className="text-[11px] text-slate-400">
                Send a message, emoji, or upload Images, PDFs, or WFDB/CSV ECG
                files below.
              </p>
            </div>
          ) : (
            visibleMessages.map((msg) => {
              const isMine = msg.senderRole === role;
              const timeLabel = new Date(msg.sentAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={msg.messageId}
                  className={`flex items-end gap-2.5 ${
                    isMine ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isMine && (
                    <PatientAvatar
                      name={msg.senderName}
                      gender="Male"
                      size="sm"
                    />
                  )}

                  {isMine && (
                    <span className="text-[10px] text-slate-400 mb-1">
                      {timeLabel}
                    </span>
                  )}

                  <div
                    className={`max-w-[84%] sm:max-w-[72%] rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs space-y-2 shadow-2xs ${
                      isMine
                        ? "btn-landing-gradient text-white rounded-br-sm"
                        : "bg-white border border-slate-200/70 text-slate-700 rounded-bl-sm"
                    }`}
                  >
                    {msg.text && (
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    )}

                    {msg.attachment && (
                      <div
                        className={`rounded-xl p-2.5 border ${
                          isMine
                            ? "bg-white/15 border-white/25 text-white"
                            : "bg-slate-50 border-slate-200 text-[var(--color-brand-navy)]"
                        }`}
                      >
                        {msg.attachment.previewUrl && (
                          <img
                            src={msg.attachment.previewUrl}
                            alt={msg.attachment.fileName}
                            className="max-h-44 rounded-lg mb-2 object-contain"
                          />
                        )}
                        <div className="flex items-center gap-2">
                          {msg.attachment.fileCategory === "image" ? (
                            <ImageIcon className="w-4 h-4 shrink-0" />
                          ) : msg.attachment.fileCategory === "wfdb" ? (
                            <Activity className="w-4 h-4 shrink-0" />
                          ) : (
                            <FileText className="w-4 h-4 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="font-extrabold truncate">
                              {msg.attachment.fileName}
                            </p>
                            <p className="text-[10px] opacity-80 uppercase">
                              {msg.attachment.fileCategory} •{" "}
                              {msg.attachment.fileSizeLabel}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {msg.attachedExamId && (
                      <Link
                        to={`/doctor/examinations/${msg.attachedExamId}`}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold ${
                          isMine
                            ? "bg-white text-[var(--color-brand-navy)]"
                            : "bg-[var(--color-brand-tint)] text-[var(--color-brand-blue)]"
                        }`}
                      >
                        <Activity className="w-3.5 h-3.5" />
                        12-Lead Study: {msg.attachedExamId.toUpperCase()}
                      </Link>
                    )}
                  </div>

                  {!isMine && (
                    <span className="text-[10px] text-slate-400 mb-1">
                      {timeLabel}
                    </span>
                  )}
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      )}
    </>
  );
}
