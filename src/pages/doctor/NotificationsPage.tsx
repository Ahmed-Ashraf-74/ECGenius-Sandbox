import { Link } from "react-router-dom";
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from "../../hooks/useNotifications";
import {
  AlertTriangle,
  Activity,
  FileCheck2,
  UserCheck,
  ArrowUpRight,
  CheckCheck,
  Bell,
} from "lucide-react";
import {
  type ClinicalNotificationDto,
} from "../../services/clinicalMockService";

import { formatRelativeTime } from "../../utils/dateFormatters";

function getCategoryStyle(category: ClinicalNotificationDto["category"]) {
  switch (category) {
    case "Critical Alert":
      return {
        icon: AlertTriangle,
        accent: "bg-rose-50 text-[var(--color-brand-pulse)]",
      };
    case "Report Finalized":
      return {
        icon: FileCheck2,
        accent: "bg-emerald-50 text-emerald-700",
      };
    case "Patient Update":
      return {
        icon: UserCheck,
        accent: "bg-indigo-50 text-indigo-700",
      };
    default:
      return {
        icon: Activity,
        accent: "bg-sky-50 text-[var(--color-brand-blue)]",
      };
  }
}

export default function NotificationsPage() {
  const { data: alerts = [], isLoading } = useNotifications();
  const markReadMutation = useMarkNotificationRead();
  const markAllMutation = useMarkAllNotificationsRead();
  const unreadCount = alerts.filter((a) => !a.read).length;

  return (
    <div className="space-y-4 max-w-4xl mx-auto animate-dash-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--color-brand-navy)]">
            Clinical Notifications & Activity Feed
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time sync for new ECG exams, AI alerts, finalized reports, and
            patient updates
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllMutation.mutate()}
            className="btn-landing-gradient px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All Read ({unreadCount})
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-3xl bg-white animate-pulse" />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200/80 p-12 text-center space-y-2">
          <Bell className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-extrabold text-[var(--color-brand-navy)]">
            No Notifications Yet
          </p>
        </div>
      ) : (
        alerts.map((item) => {
          const { icon: Icon, accent } = getCategoryStyle(item.category);
          return (
            <Link
              key={item.id}
              to={item.to}
              onClick={() => {
                if (!item.read) markReadMutation.mutate(item.id);
              }}
              className={`rounded-3xl bg-white border p-5 shadow-xs hover:shadow-md transition flex items-center justify-between gap-4 group ${
                item.read
                  ? "border-slate-200/80 opacity-85"
                  : "border-sky-300 ring-1 ring-sky-100"
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-extrabold uppercase text-slate-400">
                      {item.category}
                    </span>
                    {!item.read && (
                      <span className="px-2 py-0.5 rounded-full bg-sky-50 text-[var(--color-brand-blue)] text-[10px] font-extrabold">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-extrabold text-[var(--color-brand-navy)] group-hover:text-[var(--color-brand-blue)] transition">
                    {item.title}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 shrink-0">
                <span>{formatRelativeTime(item.createdAt)}</span>
                <ArrowUpRight className="w-4 h-4 text-[var(--color-brand-blue)]" />
              </div>
            </Link>
          );
        })
      )}
    </div>
  );
}
