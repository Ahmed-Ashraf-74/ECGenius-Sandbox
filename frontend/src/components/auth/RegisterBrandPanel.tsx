import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import type { RegisterRole } from "../../hooks/useRegisterForm";

interface RegisterBrandPanelProps {
  role: RegisterRole;
}

const DOCTOR_STEPS = [
  { num: "1", title: "Submit clinician credentials" },
  { num: "2", title: "Support verifies medical license" },
  { num: "3", title: "Access 12-lead XAI portal" },
];

const PATIENT_STEPS = [
  { num: "1", title: "Register your patient account" },
  { num: "2", title: "Link your doctor-verified ECGs" },
  { num: "3", title: "Track daily heart health habits" },
];

export default function RegisterBrandPanel({ role }: RegisterBrandPanelProps) {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [prevRole, setPrevRole] = useState<RegisterRole>(role);

  if (prevRole !== role) {
    setPrevRole(role);
    setActiveStep(0);
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 3);
    }, 1700);
    return () => clearInterval(timer);
  }, []);

  const steps = role === "doctor" ? DOCTOR_STEPS : PATIENT_STEPS;

  return (
    <div className="hidden lg:flex lg:col-span-6 rounded-[2rem] bg-gradient-to-br from-[var(--color-brand-deep)] via-[var(--color-brand-navy)] to-[var(--color-brand-blue)] animate-gradient-shift text-white p-7 sm:p-9 flex-col justify-between relative overflow-hidden min-h-[520px]">
      <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-sky-300/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-16 -left-16 w-64 h-64 rounded-full bg-[var(--color-brand-blue)]/40 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 right-6 w-40 h-40 rounded-full bg-rose-500/20 blur-2xl" />

      {/* Top Brand Mark */}
      <div className="relative z-10 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2.5 group">
          <img
            src="/images/glass-heart.png"
            alt="ECGenius"
            className="w-8 h-8 object-contain transition-transform duration-300 group-hover:scale-110"
          />
          <span className="text-lg font-black tracking-tight text-white">
            ECG<span className="text-sky-300">enius</span>
          </span>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-100/90 hover:text-white bg-white/10 hover:bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Home
        </Link>
      </div>

      {/* Center Headline */}
      <div className="relative z-10 my-10">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-xs font-medium text-sky-100 border border-white/15">
          {role === "doctor" ? "Clinician Onboarding" : "Join ECGenius Care"}
        </span>

        <h1 className="mt-5 text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.12]">
          Start your Journey
        </h1>
        <p className="mt-3 text-sm font-normal text-sky-100/85 leading-relaxed max-w-sm">
          {role === "doctor"
            ? "Request verified cardiologist access to review 12-lead ECGs with explainable AI attribution."
            : "Follow these simple steps to set up your personal cardiac companion account."}
        </p>
      </div>

      {/* Bottom 3 Auto-Cycling Numbered Cards */}
      <div className="relative z-10 grid grid-cols-3 gap-2.5">
        {steps.map((step, idx) => {
          const isActive = activeStep === idx;
          return (
            <button
              key={step.num}
              type="button"
              onClick={() => setActiveStep(idx)}
              className={`text-left rounded-2xl p-3.5 flex flex-col justify-between min-h-[112px] transition-all duration-500 cursor-pointer ${
                isActive
                  ? "bg-white text-[var(--color-brand-navy)] shadow-lg -translate-y-1"
                  : "bg-white/12 backdrop-blur-md text-white border border-white/15 hover:bg-white/18"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center transition-colors duration-500 ${
                  isActive
                    ? "bg-[var(--color-brand-navy)] text-white"
                    : "bg-white/20 text-sky-100"
                }`}
              >
                {step.num}
              </span>
              <p
                className={`text-[11px] sm:text-xs font-semibold leading-snug mt-3 transition-colors duration-500 ${
                  isActive ? "text-[var(--color-brand-navy)]" : "text-sky-100/90"
                }`}
              >
                {step.title}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
