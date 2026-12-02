import { useState, useRef } from "react";
import {
  classifyFile,
  formatFileSize,
} from "../components/chat/chatFilterReducer";
import type { ChatAttachmentDto } from "../types/ecg.types";

export function useChatAttachments() {
  const [pendingAttachment, setPendingAttachment] =
    useState<ChatAttachmentDto | null>(null);
  const [attachedExamId, setAttachedExamId] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFilePicked = (file?: File) => {
    if (!file) return;
    const category = classifyFile(file);
    if (category === "image") {
      const reader = new FileReader();
      reader.onload = () => {
        setPendingAttachment({
          fileName: file.name,
          fileSizeLabel: formatFileSize(file.size),
          fileCategory: category,
          previewUrl:
            typeof reader.result === "string" ? reader.result : undefined,
        });
      };
      reader.readAsDataURL(file);
    } else {
      setPendingAttachment({
        fileName: file.name,
        fileSizeLabel: formatFileSize(file.size),
        fileCategory: category,
      });
    }
  };

  const clearAttachments = () => {
    setPendingAttachment(null);
    setAttachedExamId("");
  };

  return {
    pendingAttachment,
    attachedExamId,
    setAttachedExamId,
    fileInputRef,
    handleFilePicked,
    clearAttachments,
  };
}
