import { Lock, Search, Sparkles, Star, X } from "lucide-react";
import PatientAvatar from "../common/PatientAvatar";
import { getThreadUnreadCount } from "../../hooks/useConsultations";
import type { ConsultationThreadDto } from "../../types/ecg.types";

export type ThreadFilterTab = "all" | "unread" | "starred" | "paid";

interface ThreadSidebarListProps {
  role: "doctor" | "patient";
  threads: ConsultationThreadDto[];
  selectedThreadId: string | null;
  isLoading: boolean;
  searchOpen: boolean;
  search: string;
  filterTab: ThreadFilterTab;
  starredIds: string[];
  onToggleSearch: () => void;
  onSearchChange: (val: string) => void;
  onFilterTabChange: (tab: ThreadFilterTab) => void;
  onOpenNewConsult: () => void;
  onSelectThread: (threadId: string) => void;
  onToggleStar: (threadId: string) => void;
}

export default function ThreadSidebarList({
  role,
  threads,
  selectedThreadId,
  isLoading,
  searchOpen,
  search,
  filterTab,
  starredIds,
  onToggleSearch,
  onSearchChange,
  onFilterTabChange,
  onOpenNewConsult,
  onSelectThread,
  onToggleStar,
}: ThreadSidebarListProps) {
  return (
    <div className={`${selectedThreadId ? "hidden lg:flex" : "flex"} lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-100 flex-col bg-white min-w-0`}>
      <div className="p-4 sm:p-5 pb-3 space-y-3 sm:space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[var(--color-brand-navy)] tracking-tight">
            Messages
          </h2>
          <button
            type="button"
            onClick={onToggleSearch}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer ${
              searchOpen
                ? "bg-[var(--color-brand-tint)] text-[var(--color-brand-blue)]"
                : "hover:bg-slate-100 text-slate-500"
            }`}
            title="Search conversations"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {searchOpen && (
          <div className="relative animate-dash-card">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name or message..."
              autoFocus
              className="w-full pl-9 pr-8 py-2 rounded-full bg-slate-100/90 text-xs font-semibold text-[var(--color-brand-navy)] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border focus:border-[var(--color-brand-blue)]"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-4 border-b border-slate-100 text-xs font-extrabold overflow-x-auto">
          {(
            [
              { id: "all", label: "All messages" },
              { id: "unread", label: "Unread" },
              { id: "starred", label: "Starred" },
              { id: "paid", label: "Paid Tier" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterTabChange(tab.id)}
              className={`pb-2.5 border-b-2 whitespace-nowrap transition cursor-pointer ${
                filterTab === tab.id
                  ? "border-[var(--color-brand-blue)] text-[var(--color-brand-blue)]"
                  : "border-transparent text-slate-400 hover:text-[var(--color-brand-navy)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {role === "patient" && (
          <button
            type="button"
            onClick={onOpenNewConsult}
            className="btn-landing-gradient w-full py-2.5 px-4 rounded-2xl text-xs font-extrabold text-white flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-200" />
            Compare Doctors & Start Session
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
        {isLoading ? (
          <div className="space-y-2 px-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 rounded-2xl bg-slate-100 animate-pulse"
              />
            ))}
          </div>
        ) : threads.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-10">
            No conversations match this filter.
          </p>
        ) : (
          threads.map((t) => {
            const isSelected = t.threadId === selectedThreadId;
            const isStarred = starredIds.includes(t.threadId);
            const myUnread = getThreadUnreadCount(t, role);
            const displayName =
              role === "doctor"
                ? t.patientName
                : t.doctorName || "Dr. Ahmed Ashraf";
            const lastMsg =
              t.messages[t.messages.length - 1]?.text ||
              (t.isPaid
                ? "Session active • Tap to open chat"
                : `Locked • ${t.feeEgp} EGP consultation fee`);

            return (
              <div
                key={t.threadId}
                onClick={() => onSelectThread(t.threadId)}
                className={`p-3 rounded-2xl transition flex items-center justify-between gap-2.5 cursor-pointer ${
                  isSelected
                    ? "bg-[var(--color-brand-tint-active)] shadow-2xs ring-1 ring-sky-200/80"
                    : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="relative shrink-0">
                    <PatientAvatar
                      name={displayName}
                      gender="Male"
                      size="md"
                    />
                    <span
                      className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white ${
                        t.isPaid ? "bg-emerald-500" : "bg-amber-400"
                      }`}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-extrabold text-[var(--color-brand-navy)] truncate">
                        {displayName}
                      </p>
                      <span
                        className={`px-1.5 py-0.2 rounded-full text-[9px] font-extrabold shrink-0 ${
                          t.tier === "PrimaryFree"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {t.tier === "PrimaryFree" ? "FREE" : `${t.feeEgp} EGP`}
                      </span>
                    </div>
                    <p
                      className={`text-[11px] truncate mt-0.5 ${
                        myUnread > 0
                          ? "font-bold text-[var(--color-brand-navy)]"
                          : "text-slate-500"
                      }`}
                    >
                      {lastMsg}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400">
                      {new Date(t.lastMessageAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleStar(t.threadId);
                      }}
                      className="text-slate-300 hover:text-amber-400 transition cursor-pointer"
                      title="Star conversation"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          isStarred
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  </div>

                  {!t.isPaid ? (
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                  ) : myUnread > 0 ? (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[var(--color-brand-pulse)] text-white text-[10px] font-extrabold flex items-center justify-center">
                      {myUnread}
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
