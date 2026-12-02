import { useState } from "react";
import { CheckCircle2, MoveHorizontal } from "lucide-react";

export default function LandingXaiComparisonSection() {
  const [sliderPos, setSliderPos] = useState(50);

  return (
      <section id="xai-compare" className="px-4 sm:px-6 py-8">
        <div className="max-w-7xl mx-auto rounded-[2.5rem] bg-white border border-slate-200/80 p-8 sm:p-14 shadow-sm">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-brand-blue)]">
                Explainable AI Transparency
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[var(--color-brand-navy)] leading-tight">
                Raw waveforms, transformed into clarity.
              </h2>
              <p className="mt-4 text-sm sm:text-[15px] font-normal text-slate-600 leading-relaxed">
                Drag the comparison slider to see how ECGenius overlays XAI
                saliency regions, automated interval markers, and diagnostic
                confidence directly onto standard 12-lead ECG paper.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm font-normal text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Highlights exact QRS & ST segments influencing AI</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Reduces manual caliper measurement time by 70%</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Doctor retains full Accept, Override & Annotate control
                  </span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7">
              <div className="relative h-80 rounded-3xl overflow-hidden border border-slate-300 shadow-inner select-none bg-ecg-grid">
                {/* AFTER LAYER */}
                <div className="absolute inset-0 flex flex-col justify-between p-6">
                  <div className="flex justify-end items-center z-10">
                    <span className="px-3.5 py-1.5 rounded-full bg-[var(--color-brand-navy)] text-white text-xs font-bold shadow-sm">
                      After: ECGenius XAI • 98.4%
                    </span>
                  </div>

                  <div className="relative w-full h-36 overflow-hidden flex items-center">
                    <div className="flex w-[200%] animate-ecg-flow">
                      {[0, 1].map((loop) => (
                        <svg
                          key={loop}
                          viewBox="0 0 600 120"
                          className="w-1/2 h-36 shrink-0"
                        >
                          <rect
                            x="118"
                            y="12"
                            width="74"
                            height="96"
                            rx="10"
                            fill="rgba(225, 29, 72, 0.14)"
                            stroke="var(--color-brand-pulse)"
                            strokeWidth="1.5"
                            strokeDasharray="4 3"
                          />
                          <rect
                            x="296"
                            y="10"
                            width="76"
                            height="100"
                            rx="10"
                            fill="rgba(225, 29, 72, 0.18)"
                            stroke="var(--color-brand-pulse)"
                            strokeWidth="1.5"
                            strokeDasharray="4 3"
                          />
                          <path
                            d="M0 65 H90 L110 48 L125 70 L142 18 L160 104 L178 52 L205 65 H265 L285 42 L302 72 L320 12 L338 108 L356 48 L385 65 H460 L480 48 L495 70 L512 20 L530 100 L548 55 L600 65"
                            fill="none"
                            stroke="var(--color-brand-navy)"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end items-center gap-3 text-xs font-mono z-10">
                    <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-lg border border-slate-200 text-slate-700">
                      PR: 158ms • QRS: 92ms • QTc: 408ms
                    </span>
                    <span className="bg-rose-50 border border-rose-200 text-[var(--color-brand-pulse)] font-bold px-3 py-1 rounded-lg">
                      XAI: V2-V4
                    </span>
                  </div>
                </div>

                {/* BEFORE LAYER (Mesh Gradient Matching Auth Card) */}
                <div
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                  className="absolute inset-0 bg-gradient-to-br from-[var(--color-brand-deep)] via-[var(--color-brand-navy)] to-[var(--color-brand-blue)] animate-gradient-shift text-white flex flex-col justify-between p-6 overflow-hidden"
                >
                  <div className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-sky-300/25 blur-3xl" />
                  <div className="pointer-events-none absolute -bottom-16 -left-12 w-48 h-48 rounded-full bg-[var(--color-brand-blue)]/35 blur-3xl" />

                  <div className="flex justify-start items-center z-10">
                    <span className="px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-sky-100 text-xs font-bold border border-white/15">
                      Before: Raw Unprocessed Signal
                    </span>
                  </div>

                  <div className="relative w-full h-36 overflow-hidden flex items-center z-10">
                    <div className="flex w-[200%] animate-ecg-flow">
                      {[0, 1].map((loop) => (
                        <svg
                          key={loop}
                          viewBox="0 0 600 120"
                          className="w-1/2 h-36 shrink-0"
                        >
                          <path
                            d="M0 65 H90 L110 48 L125 70 L142 18 L160 104 L178 52 L205 65 H265 L285 42 L302 72 L320 12 L338 108 L356 48 L385 65 H460 L480 48 L495 70 L512 20 L530 100 L548 55 L600 65"
                            fill="none"
                            stroke="var(--color-brand-sky-light)"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-start items-center text-xs font-mono text-sky-100/85 z-10">
                    <span>
                      Raw 12-lead voltage • No automated intervals or saliency
                    </span>
                  </div>
                </div>

                {/* Vertical Divider Handle */}
                <div
                  style={{ left: `${sliderPos}%` }}
                  className="absolute top-0 bottom-0 w-0.5 bg-sky-400 shadow-[0_0_15px_rgba(14,165,233,0.8)] pointer-events-none z-20"
                >
                  <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white text-[var(--color-brand-navy)] shadow-xl flex items-center justify-center border-2 border-[var(--color-brand-blue)]">
                    <MoveHorizontal className="w-5 h-5" />
                  </div>
                </div>

                <input
                  type="range"
                  min={5}
                  max={95}
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  aria-label="Compare Raw ECG and XAI Overlay"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}
