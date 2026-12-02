import { Link } from "react-router-dom";
import { MessageSquareHeart, FilePlus2, Play, Square } from "lucide-react";

const CHART_DATA = {
  Week: [
    { day: "Mon", total: 24 },
    { day: "Tue", total: 32, striped: true },
    { day: "Wed", total: 27 },
    { day: "Thu", total: 44 },
    { day: "Fri", total: 36, striped: true },
    { day: "Sat", total: 21 },
    { day: "Sun", total: 29, striped: true },
  ],
  Month: [
    { day: "W1", total: 118 },
    { day: "W2", total: 146, striped: true },
    { day: "W3", total: 132 },
    { day: "W4", total: 168 },
  ],
};

const IDLE_BASELINE_PATH =
  "M0 32 L65 32 L72 30 L78 34 L84 32 L155 32 L162 30 L168 34 L174 32 L245 32 L252 30 L258 34 L264 32 L300 32";

const LIVE_ECG_PATH =
  "M0 32 L25 32 Q32 24 38 32 L44 37 L50 8 L56 46 L62 32 Q72 20 82 32 L115 32 Q122 24 128 32 L134 37 L140 8 L146 46 L152 32 Q162 20 172 32 L205 32 Q212 24 218 32 L224 37 L230 8 L236 46 L242 32 Q252 20 262 32 L300 32";


interface DashboardAnalyticsRowProps {
  period: "Week" | "Month";
  liveStreamActive: boolean;
  onToggleLiveStream: () => void;
}

export default function DashboardAnalyticsRow({
  period,
  liveStreamActive,
  onToggleLiveStream,
}: DashboardAnalyticsRowProps) {
  const bars = CHART_DATA[period];
  const maxVal = Math.max(...bars.map((b) => b.total), 1);

  return (
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-[var(--color-brand-navy)]">
                12-Lead Examination Flow
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Live telemetry throughput ({period})
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[var(--color-brand-tint)] text-[var(--color-brand-blue)] text-xs font-extrabold">
              500Hz PTB-XL
            </span>
          </div>

          <div className="relative mt-6 pt-4">
            <div className="absolute left-0 right-0 top-6 border-t-2 border-dashed border-rose-300 flex justify-end">
              <span className="-mt-3 px-2.5 py-0.5 rounded-full bg-[var(--color-brand-pulse)] text-white text-[10px] font-bold">
                peak threshold
              </span>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-7 gap-3 items-end h-48 pt-4">
              {bars.map((bar, idx) => {
                const pct = Math.max(
                  20,
                  Math.round((bar.total / maxVal) * 100),
                );
                const isPeak = bar.total === maxVal;
                return (
                  <div
                    key={`${period}-${bar.day}`}
                    className="flex flex-col items-center h-full justify-end"
                  >
                    <span
                      className={`mb-2 px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                        isPeak
                          ? "btn-landing-gradient text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {bar.total}
                    </span>
                    <div
                      style={{
                        height: `${pct}%`,
                        animationDelay: `${idx * 220}ms`,
                      }}
                      className={`w-full rounded-t-2xl animate-bar-live ${
                        isPeak
                          ? "btn-landing-gradient"
                          : bar.striped
                            ? "bg-striped-sky border-t-2 border-[var(--color-brand-blue)]"
                            : "bg-gradient-to-t from-sky-100 to-sky-200/80 border-t-2 border-sky-400"
                      }`}
                    />
                    <span className="mt-2.5 text-xs font-bold text-slate-500">
                      {bar.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[var(--color-brand-navy)]">
                Live AI Signal Monitor
              </h3>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                    liveStreamActive ? "text-emerald-600" : "text-slate-400"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      liveStreamActive
                        ? "bg-emerald-500 animate-ping"
                        : "bg-slate-400"
                    }`}
                  />
                  {liveStreamActive ? "Active" : "Standby"}
                </span>

                <button
                  type="button"
                  onClick={() => onToggleLiveStream()}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer ${
                    liveStreamActive
                      ? "bg-rose-50 text-[var(--color-brand-pulse)] border border-rose-200 hover:bg-rose-100"
                      : "btn-landing-gradient text-white"
                  }`}
                >
                  {liveStreamActive ? (
                    <>
                      <Square className="w-2.5 h-2.5" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Play className="w-2.5 h-2.5" />
                      Simulate
                    </>
                  )}
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {liveStreamActive
                ? "Continuous Lead II rhythm preview"
                : "Standby baseline • No active ECG capture right now"}
            </p>

            <div className="mt-4 rounded-2xl bg-gradient-to-r from-[var(--color-brand-tint)] via-sky-50 to-[var(--color-brand-tint)] border border-sky-100 p-4 overflow-hidden">
              <svg
                viewBox="0 0 300 64"
                className="w-full h-16 overflow-visible"
              >
                <path
                  d={liveStreamActive ? LIVE_ECG_PATH : IDLE_BASELINE_PATH}
                  fill="none"
                  stroke={liveStreamActive ? "var(--color-brand-blue)" : "var(--color-chart-muted)"}
                  strokeWidth={liveStreamActive ? "2.4" : "1.8"}
                  strokeLinecap="round"
                  className="animate-ecg-loop"
                />
              </svg>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link
              to="/doctor/start-exam"
              className="btn-landing-gradient py-3 px-4 rounded-2xl text-xs font-bold flex items-center justify-center gap-2"
            >
              <FilePlus2 className="w-4 h-4 text-sky-200" />
              <span>Start Exam</span>
            </Link>
            <Link
              to="/doctor/consultations"
              className="btn-landing-gradient py-3 px-4 rounded-2xl text-xs font-bold flex items-center justify-center gap-2"
            >
              <MessageSquareHeart className="w-4 h-4 text-sky-200" />
              <span>Consult Chat</span>
            </Link>
          </div>
        </div>
      </div>
  );
}
