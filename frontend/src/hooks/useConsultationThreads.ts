import { useReducer, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getThreadUnreadCount } from "./useConsultations";
import { chatFilterReducer } from "../components/chat/chatFilterReducer";
import type { ThreadFilterTab } from "../components/chat/ThreadSidebarList";
import { clinicalRepository } from "../services/repositories/clinicalRepository";

export function useConsultationThreads(role: "doctor" | "patient") {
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
    filterTab,
    starredIds,
  } = filterState;

  const setSelectedThreadId = (threadId: string | null) =>
    dispatchFilter({ type: "SELECT_THREAD", threadId });

  const toggleSearch = () => {
    const nextOpen = !searchOpen;
    dispatchFilter({ type: "SET_SEARCH_OPEN", open: nextOpen });
    if (!nextOpen) {
      dispatchFilter({ type: "SET_SEARCH", search: "" });
    }
  };

  const setSearch = (value: string) =>
    dispatchFilter({ type: "SET_SEARCH", search: value });

  const setFilterTab = (tab: ThreadFilterTab) =>
    dispatchFilter({ type: "SET_FILTER_TAB", tab });

  const toggleStar = (threadId: string) =>
    dispatchFilter({ type: "TOGGLE_STAR", threadId });

  const { data: threads = [], isLoading } = useQuery({
    queryKey: ["consultation-threads"],
    queryFn: () => clinicalRepository.getConsultationThreads(),
    refetchInterval: 12000,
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

  // Reset unread message counter for the participant opening the active thread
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

  const filteredThreads = threads.filter((t) => {
    const q = search.trim().toLowerCase();
    const targetName =
      role === "doctor" ? t.patientName : t.doctorName || "Cardiologist";
    const myUnread = getThreadUnreadCount(t, role);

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

  return {
    threads,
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
  };
}
