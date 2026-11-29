import { Link } from "react-router-dom";
import { Stethoscope, ShieldAlert, ArrowRight, Activity } from "lucide-react";

export default function LandingTrustCtaSection() {
  return (
      <section id="gateways" className="px-4 sm:px-6 py-8">
        <div className="max-w-7xl mx-auto rounded-[2.5rem] bg-white border border-slate-200/80 p-8 sm:p-14 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0284c7]">
              Role-Based Access Gateways
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#052e6e]">
              Enter your ECGenius workspace
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] font-normal text-slate-600">
              Select your authorized role to sign in or register a new account.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="rounded-3xl bg-[#eef4fb] p-7 border border-slate-200/80 hover:border-[#0284c7] hover:shadow-lg transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#052e6e] text-white flex items-center justify-center mb-5">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#052e6e]">
                  Doctor Login
                </h3>
                <p className="mt-2 text-sm font-normal text-slate-600 leading-relaxed">
                  Triage critical red-alert cases, inspect 12-lead XAI overlays,
                  compare patient history, and sign off reports.
                </p>
              </div>
              <div className="mt-7 pt-4 border-t border-slate-200/80 flex items-center justify-between">
                <Link
                  to="/login?role=doctor"
                  className="text-sm font-bold text-[#052e6e] hover:text-[#0284c7] inline-flex items-center gap-1.5"
                >
                  Doctor Sign In <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register?role=doctor"
                  className="text-xs font-semibold text-[#0284c7] hover:underline"
                >
                  Activation Request
                </Link>
              </div>
            </div>

            <div className="rounded-3xl bg-[#eef4fb] p-7 border border-slate-200/80 hover:border-[#e11d48] hover:shadow-lg transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#e11d48] text-white flex items-center justify-center mb-5">
                  <Activity className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#052e6e]">
                  Patient Login
                </h3>
                <p className="mt-2 text-sm font-normal text-slate-600 leading-relaxed">
                  Understand your approved ECG report, chat with the AI
                  Assistant, and track daily heart-healthy habits.
                </p>
              </div>
              <div className="mt-7 pt-4 border-t border-slate-200/80 flex items-center justify-between">
                <Link
                  to="/login?role=patient"
                  className="text-sm font-bold text-[#e11d48] hover:text-rose-700 inline-flex items-center gap-1.5"
                >
                  Patient Sign In <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register?role=patient"
                  className="text-xs font-semibold text-[#e11d48] hover:underline"
                >
                  Patient Sign-Up
                </Link>
              </div>
            </div>

            <div className="rounded-3xl bg-[#eef4fb] p-7 border border-slate-200/80 hover:border-slate-500 hover:shadow-lg transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-slate-800 text-white flex items-center justify-center mb-5">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#052e6e]">
                  Admin Login
                </h3>
                <p className="mt-2 text-sm font-normal text-slate-600 leading-relaxed">
                  Manage user accounts, doctor activations, RBAC permissions,
                  immutable audit logs, and system health.
                </p>
              </div>
              <div className="mt-7 pt-4 border-t border-slate-200/80 flex items-center justify-between">
                <Link
                  to="/login?role=admin"
                  className="text-sm font-bold text-slate-800 hover:text-[#052e6e] inline-flex items-center gap-1.5"
                >
                  Admin Console <ArrowRight className="w-4 h-4" />
                </Link>
                <span className="text-[11px] font-semibold text-slate-400">
                  RBAC Protected
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}
