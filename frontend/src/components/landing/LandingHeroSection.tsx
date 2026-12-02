import { useState, type MouseEvent } from "react";
import { CalendarCheck } from "lucide-react";
import Button from "../common/Button";

export default function LandingHeroSection() {
  const [heroTilt, setHeroTilt] = useState({ x: 0, y: 0 });

  const handleHeroMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
    setHeroTilt({ x, y });
  };

  return (
      <section id="overview" className="px-4 sm:px-6 pt-5 pb-12">
        <div
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={() => setHeroTilt({ x: 0, y: 0 })}
          className="max-w-7xl mx-auto rounded-[2.5rem] bg-white border border-white shadow-[0_24px_70px_-15px_rgba(5,46,110,0.12)] relative overflow-hidden px-4 sm:px-14 pt-8 sm:pt-12 pb-12 sm:pb-16 lg:py-20"
        >
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full bg-gradient-to-tr from-[var(--color-brand-navy)]/15 via-sky-400/25 to-rose-500/18 blur-3xl" />

          <div className="relative z-10 grid lg:grid-cols-12 gap-4 items-center">
            {/* Left Split Headline */}
            <div className="lg:col-span-4 text-left z-20">
              <h1 className="animate-reveal-up text-[1.85rem] min-[375px]:text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-[var(--color-brand-navy)] leading-[1.06]">
                <span className="block">Not all signals</span>
                <span className="block">need guessing,</span>
                <span className="block">some need vision</span>
              </h1>
              <p className="animate-reveal-delay-1 mt-5 text-sm sm:text-[15px] font-normal text-slate-600 leading-relaxed max-w-xs">
                An AI-powered 12-lead ECG ecosystem combining real-time hardware
                acquisition and explainable deep learning.
              </p>
            </div>

            {/* Center Glass Heart Surrounded by Bold 3D Circular Orbital Waves */}
            <div className="lg:col-span-4 flex justify-center items-center py-6 lg:py-0 relative z-20">
              <div
                style={{
                  transform: `perspective(1100px) rotateX(${heroTilt.y}deg) rotateY(${heroTilt.x}deg)`,
                  transition: "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
                  transformStyle: "preserve-3d",
                }}
                className="relative flex items-center justify-center w-[16rem] h-[16rem] min-[375px]:w-[20rem] min-[375px]:h-[20rem] sm:w-[28rem] sm:h-[28rem]"
              >
                <div className="pointer-events-none absolute inset-5 rounded-full border-2 border-sky-500/55 animate-pulse-wave" />
                <div className="pointer-events-none absolute inset-5 rounded-full border-2 border-rose-500/45 animate-pulse-wave-delay" />

                <div
                  style={{ transformStyle: "preserve-3d" }}
                  className="pointer-events-none absolute inset-0 rounded-full border-[3px] border-sky-500/65 shadow-[0_0_28px_rgba(14,165,233,0.35)] animate-orbit-cw"
                >
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[var(--color-brand-blue)] ring-4 ring-sky-300/40 shadow-[0_0_16px_var(--color-brand-cyan)]" />
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[var(--color-brand-pulse)] ring-4 ring-rose-300/40 shadow-[0_0_14px_var(--color-brand-pulse)]" />
                </div>

                <div
                  style={{ transformStyle: "preserve-3d" }}
                  className="pointer-events-none absolute inset-3 rounded-full border-2 border-dashed border-[var(--color-brand-navy)]/45 animate-orbit-ccw"
                >
                  <span className="absolute top-1/2 -right-2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-sky-500 shadow-[0_0_14px_var(--color-brand-blue)]" />
                </div>

                <svg
                  viewBox="0 0 320 320"
                  className="pointer-events-none absolute inset-0 w-full h-full animate-orbit-cw opacity-85"
                >
                  <defs>
                    <linearGradient
                      id="ecgRingGrad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        stopColor="var(--color-brand-blue)"
                        stopOpacity="0.95"
                      />
                      <stop
                        offset="50%"
                        stopColor="var(--color-brand-pulse)"
                        stopOpacity="0.95"
                      />
                      <stop
                        offset="100%"
                        stopColor="var(--color-brand-navy)"
                        stopOpacity="0.45"
                      />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="160"
                    cy="160"
                    r="146"
                    fill="none"
                    stroke="url(#ecgRingGrad)"
                    strokeWidth="3.5"
                    strokeDasharray="24 10 6 10"
                    strokeLinecap="round"
                  />
                </svg>

                <img
                  src="/images/glass-heart.png"
                  alt="ECGenius 3D Glass Heart"
                  className="w-[14.5rem] h-[14.5rem] min-[375px]:w-[18.5rem] min-[375px]:h-[18.5rem] sm:w-[26rem] sm:h-[26rem] lg:w-[28rem] lg:h-[28rem] lg:scale-105 object-contain animate-heart-3d drop-shadow-[0_32px_50px_rgba(5,46,110,0.28)] relative z-10"
                />
              </div>
            </div>

            {/* Right Split Headline + Pill CTA */}
            <div className="lg:col-span-4 flex flex-col items-start lg:pl-8 z-20">
              <h2 className="animate-reveal-delay-1 text-2xl min-[375px]:text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-[var(--color-brand-navy)] leading-[1.08]">
                Cardiac care made personal
              </h2>
              <p className="animate-reveal-delay-2 mt-4 text-sm sm:text-[15px] font-normal text-slate-600 leading-relaxed">
                Instant clinical measurements, lead-level XAI heatmaps, and
                doctor-verified reports.
              </p>
              <div className="animate-reveal-delay-2 mt-7 flex flex-wrap items-center gap-3">
                <a href="#gateways">
                  <Button
                    variant="primary"
                    size="lg"
                    className="rounded-full px-7 shadow-lg shadow-sky-950/20"
                  >
                    <CalendarCheck className="w-4 h-4" />
                    Access Portal
                  </Button>
                </a>
                <a href="#Workflow">
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full px-6"
                  >
                    Explore Workflow
                  </Button>
                </a>
              </div>
            </div>
          </div>

          {/* Giant Subtle Background Watermark (Standard hyphen -) */}
          <div className="pointer-events-none select-none mt-6 lg:-mt-6 text-center overflow-hidden relative z-10">
            <span className="text-2xl min-[375px]:text-4xl sm:text-6xl lg:text-[4.35rem] xl:text-[5.25rem] font-black tracking-tight text-[var(--color-brand-navy)]/[0.05] whitespace-nowrap block">
              ECGenius - Smart. Explained.
            </span>
          </div>
        </div>
      </section>
  );
}
