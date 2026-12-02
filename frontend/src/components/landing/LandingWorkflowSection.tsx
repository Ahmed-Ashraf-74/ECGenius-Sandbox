import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import Button from "../common/Button";
import { workflowStages } from "./landingData";

export default function LandingWorkflowSection() {
  const [activeStage, setActiveStage] = useState<number>(0);
  const currentStage = workflowStages[activeStage];

  return (
      <section id="Workflow" className="px-4 sm:px-6 py-8">
        <div className="max-w-7xl mx-auto rounded-[2.5rem] bg-white border border-slate-200/80 p-8 sm:p-14 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-brand-blue)]">
              End-to-End Clinical Workflow
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[var(--color-brand-navy)]">
              From ECG lead to verified recovery plan
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] font-normal text-slate-600 leading-relaxed">
              Select any stage in the ECGenius pipeline to inspect how hardware
              telemetry, AI explainability, and clinical review connect
              seamlessly.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            {/* Hidden on Mobile, Visible on Desktop */}
            <div className="hidden lg:flex lg:col-span-5 flex-col justify-between gap-3">
              {workflowStages.map((item, idx) => {
                const StageIcon = item.icon;
                const isSelected = activeStage === idx;
                return (
                  <button
                    key={item.step}
                    onClick={() => setActiveStage(idx)}
                    className={`w-full text-left rounded-3xl p-5 border transition-all duration-300 cursor-pointer flex items-center justify-between gap-4 relative overflow-hidden ${
                      isSelected
                        ? "bg-gradient-to-br from-[var(--color-brand-deep)] via-[var(--color-brand-navy)] to-[var(--color-brand-blue)] animate-gradient-shift text-white border-sky-400/50 shadow-lg"
                        : "bg-[var(--color-brand-tint)]/80 text-[var(--color-brand-navy)] border-slate-200/80 hover:bg-sky-50"
                    }`}
                  >
                    <div className="relative z-10 flex items-center gap-4">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 font-mono text-xs font-extrabold ${
                          isSelected
                            ? "bg-white/15 backdrop-blur-md text-sky-200"
                            : "bg-white text-[var(--color-brand-blue)] shadow-2xs"
                        }`}
                      >
                        {item.step}
                      </div>
                      <div>
                        <h3 className="text-base font-bold leading-snug">
                          {item.title}
                        </h3>
                        <p
                          className={`text-xs mt-0.5 font-normal ${
                            isSelected ? "text-sky-100/85" : "text-slate-500"
                          }`}
                        >
                          {item.role}
                        </p>
                      </div>
                    </div>
                    <StageIcon
                      className={`relative z-10 w-5 h-5 shrink-0 ${
                        isSelected ? "text-sky-200" : "text-slate-400"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[var(--color-brand-deep)] via-[var(--color-brand-navy)] to-[var(--color-brand-blue)] animate-gradient-shift text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden shadow-xl">
              <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-sky-300/25 blur-3xl" />
              <div className="pointer-events-none absolute bottom-10 -left-16 w-60 h-60 rounded-full bg-[var(--color-brand-blue)]/35 blur-3xl" />
              <div className="pointer-events-none absolute top-1/2 right-8 w-40 h-40 rounded-full bg-rose-500/15 blur-2xl" />
              <div className="absolute inset-0 bg-ecg-grid opacity-[0.06] pointer-events-none" />

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <span className="px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-sky-100 text-xs font-bold tracking-wide border border-white/15">
                    Stage {currentStage.step} - {currentStage.role}
                  </span>
                  <span className="font-mono text-xs font-semibold px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-sky-100 border border-white/15">
                    Latency: {currentStage.duration}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {currentStage.title}
                </h3>
                <p className="mt-4 text-sm sm:text-base font-normal text-sky-100/90 leading-relaxed">
                  {currentStage.summary}
                </p>

                <div className="mt-7 grid sm:grid-cols-3 gap-3">
                  {currentStage.highlights.map((point) => (
                    <div
                      key={point}
                      className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/15 p-3.5 text-xs font-normal text-sky-100 flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-sky-200 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative z-10 mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {workflowStages.map((s, i) => (
                    <button
                      key={s.step}
                      onClick={() => setActiveStage(i)}
                      aria-label={`Go to stage ${s.step}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        activeStage === i
                          ? "w-8 bg-white"
                          : "w-2 bg-white/30 hover:bg-white/50"
                      }`}
                    />
                  ))}
                </div>

                <Link to="/login">
                  <Button
                    variant="secondary"
                    size="md"
                    className="rounded-full bg-white text-[var(--color-brand-navy)] hover:bg-sky-50 font-bold"
                  >
                    Launch Clinical Portal
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}
