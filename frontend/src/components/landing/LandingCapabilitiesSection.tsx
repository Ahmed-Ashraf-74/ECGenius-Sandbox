import { useState } from "react";
import { interactiveServices } from "./landingData";

export default function LandingCapabilitiesSection() {
  const [activeService, setActiveService] = useState<string>("xai");

  return (
    <>
      <section className="px-4 sm:px-6 py-6">
        <div className="max-w-7xl mx-auto rounded-[2.5rem] bg-gradient-to-br from-[var(--color-brand-deep)] via-[var(--color-brand-navy)] to-[var(--color-brand-blue)] animate-gradient-shift text-white p-8 sm:p-14 relative overflow-hidden shadow-xl">
          <div className="pointer-events-none absolute -top-24 -right-20 w-80 h-80 rounded-full bg-sky-300/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-[var(--color-brand-blue)]/35 blur-3xl" />
          <div className="pointer-events-none absolute top-1/2 right-12 w-48 h-48 rounded-full bg-rose-500/15 blur-3xl" />
          <div className="absolute inset-0 bg-ecg-grid opacity-[0.06] pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between text-xs font-semibold tracking-widest uppercase text-sky-200/85 mb-6">
            <span>About ECGenius</span>
            <span>Device • AI • Backend • Web</span>
          </div>

          <div className="relative z-10 max-w-2xl">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
              Unveil precision. Discover the ECGenius difference.
            </h2>
            <p className="mt-5 text-sky-100/90 text-sm sm:text-[15px] font-normal leading-relaxed">
              We believe cardiac diagnostics deserve transparency, speed, and
              clarity. By embedding deep learning directly into the ECG
              workflow, doctors focus on critical decisions while patients stay
              connected to their recovery.
            </p>
          </div>

          <div className="relative z-10 mt-12 pt-8 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold">12-Lead</p>
              <p className="text-xs sm:text-sm font-normal text-sky-200/85 mt-1">
                Full synchronous waveform analysis
              </p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold">98.6%</p>
              <p className="text-xs sm:text-sm font-normal text-sky-200/85 mt-1">
                Calibrated AI diagnostic confidence
              </p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold">&lt; 2 sec</p>
              <p className="text-xs sm:text-sm font-normal text-sky-200/85 mt-1">
                Device-to-Dashboard real-time sync
              </p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold">3 Portals</p>
              <p className="text-xs sm:text-sm font-normal text-sky-200/85 mt-1">
                Doctor, Patient & Technical Support
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: CORE CAPABILITIES (MESH GRADIENT ACTIVE CARDS)
         ===================================================================== */}
      <section id="capabilities" className="px-4 sm:px-6 py-12">
        <div className="max-w-7xl mx-auto rounded-[2.5rem] bg-white border border-slate-200/80 p-8 sm:p-14 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-brand-blue)]">
              Core Capabilities
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[var(--color-brand-navy)] tracking-tight">
              Expert intelligence for every heartbeat
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] font-normal text-slate-600 leading-relaxed">
              Hover or click any module to explore how ECGenius automates signal
              quality, explainable AI, and patient care.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-4 lg:h-[360px]">
            {interactiveServices.map((service) => {
              const Icon = service.icon;
              const isExpanded = activeService === service.id;
              return (
                <div
                  key={service.id}
                  onMouseEnter={() => setActiveService(service.id)}
                  onClick={() => setActiveService(service.id)}
                  style={{
                    transition:
                      "flex 1.25s cubic-bezier(0.16, 1, 0.3, 1), background 0.8s ease, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.8s ease",
                  }}
                  className={`group relative rounded-3xl p-7 cursor-pointer overflow-hidden flex flex-col justify-between border select-none ${
                    isExpanded
                      ? "lg:flex-[2.6] bg-gradient-to-br from-[var(--color-brand-deep)] via-[var(--color-brand-navy)] to-[var(--color-brand-blue)] animate-gradient-shift text-white border-sky-400/50 shadow-[0_22px_48px_-12px_rgba(2,132,199,0.38)] lg:-translate-y-1.5"
                      : "lg:flex-1 bg-gradient-to-b from-[var(--color-brand-tint)] to-[var(--color-brand-tint-alt)] text-[var(--color-brand-navy)] border-slate-200/80 hover:border-sky-300"
                  }`}
                >
                  {/* Mesh Light Orbs Inside Active Card */}
                  <div
                    className={`pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-sky-300/30 blur-2xl transition-opacity duration-1000 ${
                      isExpanded ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <div
                    className={`pointer-events-none absolute -bottom-10 left-8 w-36 h-36 rounded-full bg-rose-500/20 blur-2xl transition-opacity duration-1000 ${
                      isExpanded ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2 min-h-[48px]">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md text-sky-200 flex items-center justify-center shadow-inner transition-all duration-700 ${
                        isExpanded
                          ? "opacity-100 scale-100 translate-y-0"
                          : "opacity-0 scale-75 -translate-y-2 pointer-events-none"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <span
                      className={`text-[11px] font-mono font-semibold px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-sky-100 whitespace-nowrap transition-all duration-700 ${
                        isExpanded
                          ? "opacity-100 translate-x-0"
                          : "opacity-0 translate-x-3 pointer-events-none"
                      }`}
                    >
                      {service.metric}
                    </span>
                  </div>

                  <div className="relative z-10 mt-6">
                    <h3 className="text-lg sm:text-xl font-extrabold tracking-tight leading-snug">
                      {service.title}
                    </h3>
                    <p
                      className={`text-xs mt-1.5 font-normal transition-colors duration-500 ${
                        isExpanded ? "text-sky-100/90" : "text-slate-600"
                      }`}
                    >
                      {service.short}
                    </p>

                    <div
                      style={{
                        transition:
                          "max-height 1.15s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.75s ease 0.15s, margin-top 0.75s ease",
                      }}
                      className={`overflow-hidden ${
                        isExpanded
                          ? "max-h-36 opacity-100 mt-4"
                          : "max-h-0 opacity-0 mt-0"
                      }`}
                    >
                      <p className="text-sm font-normal text-white/90 leading-relaxed min-w-[240px]">
                        {service.detail}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
