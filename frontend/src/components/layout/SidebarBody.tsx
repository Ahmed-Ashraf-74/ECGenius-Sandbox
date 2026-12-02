import { Link } from "react-router-dom";
import {
  Home,
  LogOut,
  PanelLeft,
  Stethoscope,
  HeartPulse,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";
import type { AuthSession } from "../../types/auth.types";

export interface NavItemConfig {
  label: string;
  to: string;
  icon: LucideIcon;
  exact?: boolean;
  badge: string | null;
}

export interface SidebarBodyProps {
  isMobile?: boolean;
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  setMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isDoctor: boolean;
  isAdmin: boolean;
  clinicalNav: NavItemConfig[];
  secondaryNav: NavItemConfig[];
  isRouteActive: (to: string, exact?: boolean) => boolean;
  session: AuthSession | null;
  handleLogout: () => void;
}

export default function SidebarBody({
  isMobile = false,
  collapsed,
  setCollapsed,
  setMobileOpen,
  isDoctor,
  isAdmin,
  clinicalNav,
  secondaryNav,
  isRouteActive,
  session,
  handleLogout,
}: SidebarBodyProps) {
  const mini = !isMobile && collapsed;

  return (
    <div className="flex flex-col h-full justify-between py-6 px-3.5 select-none bg-[var(--color-surface-card-soft)]">
      <div className="space-y-6">
        <div
          className={`flex items-center ${
            mini ? "justify-center" : "justify-between px-2"
          }`}
        >
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center gap-2.5"
          >
            <div className="w-9 h-9 rounded-xl btn-landing-gradient flex items-center justify-center shadow-xs">
              <img
                src="/images/glass-heart.png"
                alt="ECGenius"
                className="w-5 h-5 object-contain"
              />
            </div>
            {!mini && (
              <span className="text-lg font-black tracking-tight text-[var(--color-brand-navy)]">
                ECG<span className="text-[var(--color-brand-blue)]">enius</span>
              </span>
            )}
          </Link>

          {!isMobile && (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden lg:inline-flex p-1.5 rounded-xl text-slate-400 hover:text-[var(--color-brand-navy)] hover:bg-slate-100 transition cursor-pointer"
              title={mini ? "Expand" : "Collapse"}
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        <div>
          {!mini && (
            <p className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              {isDoctor ? "Clinical Core" : "Patient Portal"}
            </p>
          )}
          <nav className="space-y-1">
            {clinicalNav.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.to, item.exact);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  title={mini ? item.label : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center ${
                    mini ? "justify-center px-2" : "justify-between px-3"
                  } py-2.5 rounded-2xl text-[13px] font-bold transition-all ${
                    active
                      ? "bg-white text-[var(--color-brand-navy)] shadow-[0_6px_18px_-6px_rgba(5,46,110,0.16)] border border-sky-100"
                      : "text-slate-500 hover:bg-white/80 hover:text-[var(--color-brand-navy)]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`relative w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                        active
                          ? "btn-landing-gradient text-white"
                          : "bg-slate-100/90 text-slate-500"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {mini && item.badge && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[var(--color-brand-pulse)] ring-2 ring-white" />
                      )}
                    </span>
                    {!mini && <span className="truncate">{item.label}</span>}
                  </div>
                  {!mini && item.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--color-brand-pulse)] text-white text-[10px] font-extrabold animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {secondaryNav.length > 0 && (
          <div>
            {!mini && (
              <p className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                Records &amp; Comms
              </p>
            )}
            <nav className="space-y-1">
              {secondaryNav.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    title={mini ? item.label : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center ${
                      mini ? "justify-center px-2" : "justify-between px-3"
                    } py-2.5 rounded-2xl text-[13px] font-bold transition-all ${
                      active
                        ? "bg-white text-[var(--color-brand-navy)] shadow-[0_6px_18px_-6px_rgba(5,46,110,0.16)] border border-sky-100"
                        : "text-slate-500 hover:bg-white/80 hover:text-[var(--color-brand-navy)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`relative w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                          active
                            ? "btn-landing-gradient text-white"
                            : "bg-slate-100/90 text-slate-500"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {mini && item.badge && (
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[var(--color-brand-pulse)] ring-2 ring-white" />
                        )}
                      </span>
                      {!mini && <span className="truncate">{item.label}</span>}
                    </div>
                    {!mini && item.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-[var(--color-brand-pulse)] text-white text-[10px] font-extrabold">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-slate-200/70 space-y-1.5">
        <div
          className={`flex items-center ${
            mini ? "justify-center" : "gap-2.5 px-2.5"
          } py-2`}
        >
          <div className="w-8 h-8 rounded-full btn-landing-gradient text-white flex items-center justify-center shrink-0">
            {isDoctor ? (
              <Stethoscope className="w-4 h-4" />
            ) : isAdmin ? (
              <ShieldAlert className="w-4 h-4" />
            ) : (
              <HeartPulse className="w-4 h-4" />
            )}
          </div>
          {!mini && (
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[var(--color-brand-navy)] truncate">
                {session?.fullName ||
                  (isDoctor
                    ? "Dr. Ahmed Ashraf"
                    : isAdmin
                      ? "System Admin"
                      : "Mahmoud Abdel-Rahman")}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {session?.email ||
                  (isDoctor
                    ? "doctor@ecgenius.health"
                    : "patient@ecgenius.health")}
              </p>
            </div>
          )}
        </div>

        <div className={`flex ${mini ? "flex-col gap-1" : "gap-1.5"}`}>
          <Link
            to="/"
            title="Public Home (Keep Session)"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100/80 hover:bg-slate-200/70 text-[11px] font-bold text-slate-600 transition"
          >
            <Home className="w-3.5 h-3.5" />
            {!mini && <span>Home</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-[11px] font-bold text-[var(--color-brand-pulse)] transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {!mini && <span>Exit</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
