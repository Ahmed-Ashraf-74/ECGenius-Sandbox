import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Activity,
  Sparkles,
  FileCheck2,
  RefreshCw,
} from "lucide-react";
import Button from "../../components/common/Button";
import DashboardAnalyticsRow from "../../components/doctor/dashboard/DashboardAnalyticsRow";
import DashboardPrioritizedCases from "../../components/doctor/dashboard/DashboardPrioritizedCases";
import { useExaminations } from "../../hooks/useExaminations";

function AnimatedNumber({
  target,
  suffix = "",
}: {
  target: number;
  suffix?: string;
}) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let frame = 0;
    const totalFrames = 28;
    const timer = setInterval(() => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Number((target * eased).toFixed(target % 1 === 0 ? 0 : 1)));
      if (frame >= totalFrames) clearInterval(timer);
    }, 24);
    return () => clearInterval(timer);
  }, [target]);

  return (
    <span className="tabular-nums">
      {val}
      {suffix}
    </span>
  );
}

export default function DoctorDashboard() {
  const [period, setPeriod] = useState<"Week" | "Month">("Week");
  const [liveStreamActive, setLiveStreamActive] = useState(false);

  const { data: examinations = [], isLoading, isError, refetch } = useExaminations();

  const criticalExams = examinations.filter(
    (e) => e.riskLevel === "Critical" && e.status !== "Reviewed",
  );
  const reviewedCount = examinations.filter(
    (e) => e.status === "Reviewed" || e.status === "Completed",
  ).length;
  const avgConfidence = examinations.length
    ? Number(
        (
          examinations.reduce(
            (acc, e) => acc + (e.aiAnalysis?.confidenceScore ?? 0),
            0,
          ) / examinations.length
        ).toFixed(1),
      )
    : 95.4;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-3xl bg-white animate-pulse" />
          ))}
        </div>
        <div className="h-80 rounded-3xl bg-white animate-pulse" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-3xl bg-white border border-rose-200 p-10 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-[var(--color-brand-pulse)] mx-auto" />
        <h2 className="text-lg font-extrabold text-[var(--color-brand-navy)]">
          Unable to Load Clinical Dashboard
        </h2>
        <Button variant="primary" size="sm" onClick={() => refetch()}>
          <RefreshCw className="w-4 h-4 mr-1.5" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-7 max-w-6xl mx-auto">
      {/* Header + Period Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-dash-card">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-brand-navy)] tracking-tight">
            Welcome back, Dr. Ahmed
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Here is your prioritized cardiology summary for today.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1.5 rounded-full bg-white border border-slate-200/80 shadow-2xs self-start">
          {(["Week", "Month"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setPeriod(tab)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                period === tab
                  ? "btn-landing-gradient text-white"
                  : "text-slate-500 hover:text-[var(--color-brand-navy)]"
              }`}
            >
              This {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ROW 1: 4 Clickable KPI Cards with Continuously Moving Colors */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Link
          to="/doctor/examinations?risk=Critical"
          className="card-animated-tint relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-200/80 via-rose-100/70 to-amber-50/80 border border-rose-200/90 p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all block"
        >
          <div className="animate-orb-float pointer-events-none absolute -right-5 -top-5 w-24 h-24 rounded-full bg-rose-400/35 blur-xl" />
          <div className="flex items-center justify-between relative z-10">
            <div className="w-10 h-10 rounded-full bg-white text-[var(--color-brand-pulse)] flex items-center justify-center shadow-2xs">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/90 text-[var(--color-brand-pulse)] text-[11px] font-extrabold">
              Red Alerts
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold text-slate-600 relative z-10">
            Needs Urgent Review
          </p>
          <p className="mt-1 text-3xl font-black text-[var(--color-brand-navy)] relative z-10">
            <AnimatedNumber target={criticalExams.length} />
          </p>
        </Link>

        <Link
          to="/doctor/examinations"
          className="card-animated-tint relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-200/85 via-blue-100/75 to-indigo-100/80 border border-sky-200/90 p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all block"
        >
          <div className="animate-orb-float pointer-events-none absolute -right-5 -top-5 w-24 h-24 rounded-full bg-sky-400/35 blur-xl" />
          <div className="flex items-center justify-between relative z-10">
            <div className="w-10 h-10 rounded-full bg-white text-[var(--color-brand-blue)] flex items-center justify-center shadow-2xs">
              <Activity className="w-5 h-5" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/90 text-[var(--color-brand-blue)] text-[11px] font-extrabold">
              +14%
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold text-slate-600 relative z-10">
            Active Examinations
          </p>
          <p className="mt-1 text-3xl font-black text-[var(--color-brand-navy)] relative z-10">
            <AnimatedNumber target={examinations.length} />
          </p>
        </Link>

        <Link
          to="/doctor/start-exam"
          className="card-animated-tint relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-200/80 via-sky-100/75 to-purple-100/75 border border-indigo-200/90 p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all block"
        >
          <div className="animate-orb-float pointer-events-none absolute -right-5 -top-5 w-24 h-24 rounded-full bg-indigo-400/35 blur-xl" />
          <div className="flex items-center justify-between relative z-10">
            <div className="w-10 h-10 rounded-full bg-white text-[var(--color-brand-navy)] flex items-center justify-center shadow-2xs">
              <Sparkles className="w-5 h-5 text-[var(--color-brand-blue)]" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/90 text-[var(--color-brand-navy)] text-[11px] font-extrabold">
              XAI Engine
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold text-slate-600 relative z-10">
            Mean AI Confidence
          </p>
          <p className="mt-1 text-3xl font-black text-[var(--color-brand-navy)] relative z-10">
            <AnimatedNumber target={avgConfidence} suffix="%" />
          </p>
        </Link>

        <Link
          to="/doctor/reports"
          className="card-animated-tint relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-200/80 via-teal-100/70 to-sky-100/75 border border-emerald-200/90 p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all block"
        >
          <div className="animate-orb-float pointer-events-none absolute -right-5 -top-5 w-24 h-24 rounded-full bg-emerald-400/35 blur-xl" />
          <div className="flex items-center justify-between relative z-10">
            <div className="w-10 h-10 rounded-full bg-white text-emerald-600 flex items-center justify-center shadow-2xs">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/90 text-emerald-700 text-[11px] font-extrabold">
              Signed
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold text-slate-600 relative z-10">
            Approved Reports
          </p>
          <p className="mt-1 text-3xl font-black text-[var(--color-brand-navy)] relative z-10">
            <AnimatedNumber target={reviewedCount} />
          </p>
        </Link>
      </div>


      <DashboardAnalyticsRow
        period={period}
        liveStreamActive={liveStreamActive}
        onToggleLiveStream={() => setLiveStreamActive((prev) => !prev)}
      />

      <DashboardPrioritizedCases examinations={examinations} />
    </div>
  );
}
