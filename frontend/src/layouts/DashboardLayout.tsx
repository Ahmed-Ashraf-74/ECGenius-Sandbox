import { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Users,
  Activity,
  FilePlus2,
  FileCheck2,
  MessageSquareHeart,
  Bell,
  Settings,
  Menu,
  X,
  HeartPulse,
  ShieldAlert,
} from "lucide-react";
import { clearSession, getStoredSession } from "../services/api";
import SidebarBody from "../components/layout/SidebarBody";
import { useConsultationThreads, getThreadUnreadCount } from "../hooks/useConsultations";
import { useNotifications } from "../hooks/useNotifications";

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const session = getStoredSession();
  const isDoctor = location.pathname.startsWith("/doctor");
  const isAdmin = location.pathname.startsWith("/admin");

  const { data: threads = [] } = useConsultationThreads();
  const { data: notifications = [] } = useNotifications();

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

  const doctorUnreadChatCount = threads.reduce((sum, t) => sum + getThreadUnreadCount(t, "doctor"), 0);
  const patientUnreadChatCount = threads.reduce((sum, t) => sum + getThreadUnreadCount(t, "patient"), 0);
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const handleLogout = () => {
    clearSession();
    const roleParam = isDoctor ? "doctor" : isAdmin ? "admin" : "patient";
    navigate(`/login?role=${roleParam}`);
  };

  const clinicalNav = isDoctor
    ? [
        {
          label: "Dashboard",
          to: "/doctor",
          icon: LayoutDashboard,
          exact: true,
          badge: null as string | null,
        },
        {
          label: "Start Examination",
          to: "/doctor/start-exam",
          icon: FilePlus2,
          exact: false,
          badge: null as string | null,
        },
        {
          label: "Examinations",
          to: "/doctor/examinations",
          icon: Activity,
          exact: false,
          badge: null as string | null,
        },
        {
          label: "Patients",
          to: "/doctor/patients",
          icon: Users,
          exact: false,
          badge: null as string | null,
        },
      ]
    : isAdmin
      ? [
          {
            label: "Admin Overview",
            to: "/admin",
            icon: ShieldAlert,
            exact: true,
            badge: null as string | null,
          },
        ]
      : [
          {
            label: "Heart Dashboard",
            to: "/patient",
            icon: HeartPulse,
            exact: true,
            badge: null as string | null,
          },
          {
            label: "Consultations & Chat",
            to: "/patient/consultations",
            icon: MessageSquareHeart,
            exact: false,
            badge:
              patientUnreadChatCount > 0
                ? String(patientUnreadChatCount)
                : null,
          },
        ];

  const secondaryNav = isDoctor
    ? [
        {
          label: "Reports",
          to: "/doctor/reports",
          icon: FileCheck2,
          badge: null as string | null,
        },
        {
          label: "Consultations",
          to: "/doctor/consultations",
          icon: MessageSquareHeart,
          badge:
            doctorUnreadChatCount > 0 ? String(doctorUnreadChatCount) : null,
        },
        {
          label: "Notifications",
          to: "/doctor/notifications",
          icon: Bell,
          badge: unreadNotifCount > 0 ? String(unreadNotifCount) : null,
        },
        {
          label: "Settings",
          to: "/doctor/settings",
          icon: Settings,
          badge: null as string | null,
        },
      ]
    : [];

  const isRouteActive = (to: string, exact = false) =>
    exact ? location.pathname === to : location.pathname.startsWith(to);

  const pageTitleMap: Record<string, string> = {
    "/doctor": "Clinical Overview",
    "/doctor/start-exam": "Start New ECG Examination",
    "/doctor/examinations": "12-Lead ECG Examinations",
    "/doctor/patients": "Patient Management",
    "/doctor/reports": "Clinical Reports Archive",
    "/doctor/consultations": "Patient Consultations & Chat",
    "/doctor/notifications": "Notifications Center",
    "/doctor/settings": "Doctor Profile & Settings",
    "/patient": "My Heart Health Dashboard",
    "/patient/consultations": "Cardiologist Consultations & Chat",
  };

  const currentHeading =
    Object.entries(pageTitleMap).find(([path]) =>
      path === "/doctor" || path === "/patient"
        ? location.pathname === path
        : location.pathname.startsWith(path),
    )?.[1] || "ECGenius Workspace";

  

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-bg-frame-from)] via-[var(--color-bg-frame-via)] to-[var(--color-bg-frame-to)] p-2 sm:p-4 lg:p-5 text-slate-900">
      <div className="max-w-[1440px] mx-auto min-h-[calc(100vh-2.5rem)] rounded-2xl sm:rounded-[2.25rem] bg-white shadow-[0_28px_80px_-24px_rgba(5,46,110,0.16)] border border-white flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex shrink-0 border-r border-slate-200/70 flex-col transition-all duration-300 ${
            collapsed ? "w-20" : "w-60"
          }`}
        >
          <SidebarBody
            collapsed={collapsed}
            setCollapsed={setCollapsed}
            setMobileOpen={setMobileOpen}
            isDoctor={isDoctor}
            isAdmin={isAdmin}
            clinicalNav={clinicalNav}
            secondaryNav={secondaryNav}
            isRouteActive={isRouteActive}
            session={session}
            handleLogout={handleLogout}
          />
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 w-72 max-w-[85vw] bg-white flex flex-col shadow-2xl">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="absolute top-5 right-4 p-2 rounded-xl bg-slate-100 text-[var(--color-brand-navy)]"
              >
                <X className="w-4 h-4" />
              </button>
              <SidebarBody
                isMobile
                collapsed={collapsed}
                setCollapsed={setCollapsed}
                setMobileOpen={setMobileOpen}
                isDoctor={isDoctor}
                isAdmin={isAdmin}
                clinicalNav={clinicalNav}
                secondaryNav={secondaryNav}
                isRouteActive={isRouteActive}
                session={session}
                handleLogout={handleLogout}
              />
            </aside>
          </div>
        )}

        {/* Clean Spacious Workspace */}
        <div className="flex-1 flex flex-col min-w-0 bg-[var(--color-surface-workspace)]">
          <header className="px-3 sm:px-8 py-3 sm:py-4 flex items-center justify-between gap-2 sm:gap-4 flex-nowrap border-b border-slate-200/60 bg-white/75 backdrop-blur-md sticky top-0 z-30">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-white border border-slate-200 text-[var(--color-brand-navy)]"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-sm min-[380px]:text-base sm:text-xl font-extrabold text-[var(--color-brand-navy)] tracking-tight truncate">
                  {currentHeading}
                </h1>
              </div>
            </div>

            {isDoctor ? (
              <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                <Link
                  to="/doctor/consultations"
                  className="relative p-2 sm:p-2.5 rounded-full bg-white border border-slate-200/80 text-[var(--color-brand-navy)] hover:border-sky-300 transition shadow-2xs"
                  title="Consultations"
                >
                  <MessageSquareHeart className="w-4 h-4" />
                  {doctorUnreadChatCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--color-brand-pulse)] text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white">
                      {doctorUnreadChatCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/doctor/notifications"
                  className="relative p-2 sm:p-2.5 rounded-full bg-white border border-slate-200/80 text-[var(--color-brand-navy)] hover:border-sky-300 transition shadow-2xs"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--color-brand-pulse)] ring-2 ring-white" />
                  )}
                </Link>

                <Link
                  to="/doctor/start-exam"
                  className="btn-landing-gradient px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"
                >
                  <FilePlus2 className="w-3.5 h-3.5 text-sky-200" />
                  <span className="hidden min-[430px]:inline">Start Exam</span>
                </Link>
              </div>
            ) : (
              !isAdmin && (
                <Link
                  to="/patient/consultations"
                  className="relative btn-landing-gradient px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0"
                >
                  <MessageSquareHeart className="w-3.5 h-3.5 text-sky-200" />
                  <span>Consult Cardiologist</span>
                  {patientUnreadChatCount > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full bg-[var(--color-brand-pulse)] text-white text-[10px] font-extrabold">
                      {patientUnreadChatCount} new
                    </span>
                  )}
                </Link>
              )
            )}
          </header>

          <main className="flex-1 p-3.5 sm:p-8 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}


