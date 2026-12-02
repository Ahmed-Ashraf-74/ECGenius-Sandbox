import type { FormEvent, RefObject } from "react";
import { Activity, Paperclip, Send, Smile } from "lucide-react";
import Button from "../common/Button";
import type { ExaminationDto } from "../../types/ecg.types";

const MEDICAL_EMOJIS = ["❤️", "🩺", "🫀", "💊", "📋", "✅", "🙏", "👍", "⚠️", "📊"];

export interface PendingAttachmentItem {
  fileName: string;
  fileSizeLabel: string;
  fileCategory: "image" | "pdf" | "wfdb" | "other";
  previewUrl?: string;
}

interface ChatComposerBarProps {
  messageText: string;
  emojiOpen: boolean;
  pendingAttachment: PendingAttachmentItem | null;
  attachedExamId: string;
  patientExams: ExaminationDto[];
  isSending: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onMessageChange: (val: string) => void;
  onToggleEmoji: () => void;
  onFilePicked: (file?: File) => void;
  onClearAttachment: () => void;
  onSelectAttachedExam: (examId: string) => void;
  onSend: (e: FormEvent) => void;
}

export default function ChatComposerBar({
  messageText,
  emojiOpen,
  pendingAttachment,
  attachedExamId,
  patientExams,
  isSending,
  fileInputRef,
  onMessageChange,
  onToggleEmoji,
  onFilePicked,
  onClearAttachment,
  onSelectAttachedExam,
  onSend,
}: ChatComposerBarProps) {
  return (
    <div className="bg-white border-t border-slate-100">
      {(pendingAttachment || attachedExamId) && (
        <div className="px-6 py-2 bg-[var(--color-brand-tint)] border-b border-sky-200 flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[var(--color-brand-navy)] flex items-center gap-2">
            <Paperclip className="w-3.5 h-3.5 text-[var(--color-brand-blue)]" />
            {pendingAttachment
              ? `${pendingAttachment.fileName} (${pendingAttachment.fileSizeLabel})`
              : `ECG Study: ${attachedExamId.toUpperCase()}`}
          </span>
          <button
            type="button"
            onClick={onClearAttachment}
            className="text-rose-600 font-bold hover:underline cursor-pointer"
          >
            Remove
          </button>
        </div>
      )}

      {emojiOpen && (
        <div className="px-6 py-2 bg-white border-b border-slate-100 flex flex-wrap gap-1.5">
          {MEDICAL_EMOJIS.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => onMessageChange(`${messageText}${em}`)}
              className="w-8 h-8 rounded-xl hover:bg-slate-100 text-base flex items-center justify-center transition cursor-pointer"
            >
              {em}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={onSend} className="p-2.5 sm:p-4 flex items-center gap-1.5 sm:gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf,.dat,.hea,.csv,.json"
          className="hidden"
          onChange={(e) => onFilePicked(e.target.files?.[0])}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-9 h-9 rounded-full hover:bg-slate-100 text-slate-500 hover:text-[var(--color-brand-blue)] flex items-center justify-center transition cursor-pointer shrink-0"
          title="Attach image, PDF, or WFDB file"
        >
          <Paperclip className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleEmoji}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer shrink-0 ${
            emojiOpen
              ? "bg-[var(--color-brand-tint)] text-[var(--color-brand-blue)]"
              : "hover:bg-slate-100 text-slate-500"
          }`}
          title="Insert emoji"
        >
          <Smile className="w-4 h-4" />
        </button>

        {patientExams.length > 0 && (
          <div className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-slate-100 text-[11px] font-bold text-[var(--color-brand-navy)]">
            <Activity className="w-3.5 h-3.5 text-[var(--color-brand-blue)]" />
            <select
              value={attachedExamId}
              onChange={(e) => onSelectAttachedExam(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer"
              title="Attach 12-Lead ECG study"
            >
              <option value="">Attach ECG...</option>
              {patientExams.map((ex) => (
                <option key={ex.examinationId} value={ex.examinationId}>
                  {ex.examinationId.toUpperCase()} ({ex.riskLevel})
                </option>
              ))}
            </select>
          </div>
        )}

        <input
          type="text"
          value={messageText}
          onChange={(e) => onMessageChange(e.target.value)}
          placeholder="Write a clinical message..."
          className="flex-1 min-w-0 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full bg-slate-100/90 text-xs font-semibold text-[var(--color-brand-navy)] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border focus:border-[var(--color-brand-blue)]"
        />

        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={
            isSending ||
            (!messageText.trim() && !pendingAttachment && !attachedExamId)
          }
        >
          <Send className="w-3.5 h-3.5" />
          Send
        </Button>
      </form>
    </div>
  );
}
