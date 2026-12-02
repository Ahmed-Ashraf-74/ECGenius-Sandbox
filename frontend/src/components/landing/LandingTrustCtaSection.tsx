import { Link } from "react-router-dom";
import { Stethoscope, ShieldAlert, ArrowRight, Activity } from "lucide-react";

export default function LandingTrustCtaSection() {
  return (
      <section id="gateways" className="px-4 sm:px-6 py-8">
        <div className="max-w-7xl mx-auto rounded-3xl sm:rounded-[2.5rem] bg-white border border-slate-200/80 p-5 sm:p-14 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-brand-blue)]">
              Role-Based Access Gateways
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[var(--color-brand-navy)]">
              Enter your ECGenius workspace
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] font-normal text-slate-600">
              Select your authorized role to sign in or register a new account.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="rounded-2xl sm:rounded-3xl bg-[var(--color-brand-tint)] p-5 sm:p-7 border border-slate-200/80 hover:border-[var(--color-brand-blue)] hover:shadow-lg transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[var(--color-brand-navy)] text-white flex items-center justify-center mb-5">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[var(--color-brand-navy)]">
                  Doctor Login
                </h3>
                <p className="mt-2 text-sm font-normal text-slate-600 leading-relaxed">
                  Triage critical red-alert cases, inspect 12-lead XAI overlays,
                  compare patient history, and sign off reports.
                </p>
              </div>
              <div className="mt-6 pt-3.5 border-t border-slate-200/80 flex items-center justify-between gap-2 flex-nowrap">
                <Link
                  to="/login?role=doctor"
                  className="text-xs sm:text-sm font-bold text-[var(--color-brand-navy)] hover:text-[var(--color-brand-blue)] inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"
                >
                  Doctor Sign In <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register?role=doctor"
                  className="text-[11px] sm:text-xs font-semibold text-[var(--color-brand-blue)] hover:underline whitespace-nowrap"
                >
                  Activation Request
                </Link>
              </div>
            </div>

            <div className="rounded-2xl sm:rounded-3xl bg-[var(--color-brand-tint)] p-5 sm:p-7 border border-slate-200/80 hover:border-[var(--color-brand-pulse)] hover:shadow-lg transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[var(--color-brand-pulse)] text-white flex items-center justify-center mb-5">
                  <Activity className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[var(--color-brand-navy)]">
                  Patient Login
                </h3>
                <p className="mt-2 text-sm font-normal text-slate-600 leading-relaxed">
                  Understand your approved ECG report, chat with the AI
                  Assistant, and track daily heart-healthy habits.
                </p>
              </div>
              <div className="mt-6 pt-3.5 border-t border-slate-200/80 flex items-center justify-between gap-2 flex-nowrap">
                <Link
                  to="/login?role=patient"
                  className="text-xs sm:text-sm font-bold text-[var(--color-brand-pulse)] hover:text-rose-700 inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"
                >
                  Patient Sign In <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register?role=patient"
                  className="text-[11px] sm:text-xs font-semibold text-[var(--color-brand-pulse)] hover:underline whitespace-nowrap"
                >
                  Patient Sign-Up
                </Link>
              </div>
            </div>

            <div className="rounded-2xl sm:rounded-3xl bg-[var(--color-brand-tint)] p-5 sm:p-7 border border-slate-200/80 hover:border-slate-500 hover:shadow-lg transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-slate-800 text-white flex items-center justify-center mb-5">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[var(--color-brand-navy)]">
                  Admin Login
                </h3>
                <p className="mt-2 text-sm font-normal text-slate-600 leading-relaxed">
                  Manage user accounts, doctor activations, RBAC permissions,
                  immutable audit logs, and system health.
                </p>
              </div>
              <div className="mt-6 pt-3.5 border-t border-slate-200/80 flex items-center justify-between gap-2 flex-nowrap">
                <Link
                  to="/login?role=admin"
                  className="text-xs sm:text-sm font-bold text-slate-800 hover:text-[var(--color-brand-navy)] inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"
                >
                  Admin Console <ArrowRight className="w-4 h-4" />
                </Link>
                <span className="text-[10px] sm:text-[11px] font-semibold text-slate-400 whitespace-nowrap">
                  RBAC Protected
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}
