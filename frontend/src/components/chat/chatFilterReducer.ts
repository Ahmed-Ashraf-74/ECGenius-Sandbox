import type { ThreadFilterTab } from "./ThreadSidebarList";
import type { ChatAttachmentDto } from "../../types/ecg.types";

export function classifyFile(file: File): ChatAttachmentDto["fileCategory"] {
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

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}


export interface ChatFilterState {
  selectedThreadId: string | null;
  searchOpen: boolean;
  search: string;
  inChatSearchOpen: boolean;
  inChatQuery: string;
  filterTab: ThreadFilterTab;
  starredIds: string[];
}

export type ChatFilterAction =
  | { type: "SELECT_THREAD"; threadId: string | null }
  | { type: "SET_SEARCH_OPEN"; open: boolean }
  | { type: "SET_SEARCH"; search: string }
  | { type: "SET_IN_CHAT_SEARCH_OPEN"; open: boolean }
  | { type: "SET_IN_CHAT_QUERY"; query: string }
  | { type: "SET_FILTER_TAB"; tab: ThreadFilterTab }
  | { type: "TOGGLE_STAR"; threadId: string };

export function chatFilterReducer(state: ChatFilterState, action: ChatFilterAction): ChatFilterState {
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
