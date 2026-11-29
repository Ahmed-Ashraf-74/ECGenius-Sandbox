import { useNavigate } from "react-router-dom";
import { Activity, AlertTriangle, ArrowRight } from "lucide-react";
import Button from "../common/Button";
import type { PatientDto } from "../../types/ecg.types";

export const ECG_TIMELINE_STEPS = [
  {
    step: "01",
    title: "Signal / ECG Image Ingestion",
    desc: "Calibrating 500Hz grid & digitizing 12-lead trace contours",
  },
  {
    step: "02",
    title: "Baseline Drift & R-Peak Extraction",
    desc: "Isolating P-QRS-T complexes and scanning beat regularity",
  },
  {
    step: "03",
    title: "ResNet1D-XAI Inference & Saliency",
    desc: "Detecting ST-segment & T-wave abnormalities across leads",
  },
  {
    step: "04",
    title: "Patient Record & Report Sync",
    desc: "Full 12-lead diagnostic signal mapped with all detected anomalies",
  },
];

export interface ActiveBoxState {
  active: boolean;
  boxX: number;
  boxLabel: string;
}

export interface LoggedWarning {
  id: string;
  tag: string;
  text: string;
}

interface LiveEcgSimulationMonitorProps {
  isIdle: boolean;
  isCompleted: boolean;
  wavePaused: boolean;
  activeBox: ActiveBoxState;
  currentWavePath: string;
  detectedWarnings: LoggedWarning[];
  runningStep: number;
  createdExamId: string | null;
  activePatient: PatientDto | null;
}

export default function LiveEcgSimulationMonitor({
  isIdle,
  isCompleted,
  wavePaused,
  activeBox,
  currentWavePath,
  detectedWarnings,
  runningStep,
  createdExamId,
  activePatient,
}: LiveEcgSimulationMonitorProps) {
  const navigate = useNavigate();

  return (
    <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-7 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#052e6e]">
            AI Diagnostic Journey
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {isIdle
              ? "Standby baseline • Waiting for ECG acquisition to begin waveform simulation"
              : isCompleted
                ? "Analysis Complete • Full signal & anomalies mapped and saved to patient record"
                : activeBox.active
                  ? "Signal paused • Anomaly detected on waveform"
                  : "Scanning continuous 12-lead ECG stream..."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              isIdle
                ? "bg-slate-100 text-slate-500 border border-slate-200"
                : activeBox.active
                  ? "bg-rose-50 text-[#e11d48] border border-rose-200"
                  : isCompleted
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-sky-50 text-[#0284c7] border border-sky-200"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isIdle
                  ? "bg-slate-400"
                  : activeBox.active
                    ? "bg-[#e11d48] animate-ping"
                    : isCompleted
                      ? "bg-emerald-600"
                      : "bg-[#0284c7] animate-ping"
              }`}
            />
            {isIdle
              ? "Standby • No Active ECG"
              : activeBox.active
                ? "Paused on Anomaly"
                : isCompleted
                  ? "Completed & Saved"
                  : "Live ECG Simulation"}
          </span>

          {createdExamId && (
            <Button
              variant="primary"
              size="sm"
              onClick={() =>
                navigate(`/doctor/examinations/${createdExamId}`)
              }
            >
              Inspect 12-Lead XAI
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Waveform Strip */}
      <div
        className={`rounded-2xl bg-ecg-grid border p-4 overflow-hidden transition-colors duration-300 ${
          activeBox.active
            ? "border-[#e11d48] shadow-sm"
            : isIdle
              ? "border-slate-200/80"
              : "border-rose-200/80"
        }`}
      >
        <svg viewBox="0 0 300 64" className="w-full h-24 overflow-visible">
          {activeBox.active && !isCompleted && (
            <g className="animate-dash-card">
              <rect
                x={activeBox.boxX}
                y="3"
                width="66"
                height="56"
                rx="7"
                fill="rgba(225, 29, 72, 0.16)"
                stroke="#e11d48"
                strokeWidth="1.9"
                strokeDasharray="4 2"
              />
              <text
                x={activeBox.boxX + 5}
                y="12"
                fontSize="7.2"
                fontWeight="bold"
                fill="#e11d48"
              >
                {activeBox.boxLabel}
              </text>
            </g>
          )}

          {isCompleted && (
            <g>
              <rect
                x="112"
                y="3"
                width="66"
                height="56"
                rx="6"
                fill="rgba(225, 29, 72, 0.14)"
                stroke="#e11d48"
                strokeWidth="1.6"
                strokeDasharray="3 2"
              />
              <text
                x="116"
                y="12"
                fontSize="6.8"
                fontWeight="bold"
                fill="#e11d48"
              >
                ST-Elevation
              </text>

              <rect
                x="206"
                y="3"
                width="66"
                height="56"
                rx="6"
                fill="rgba(225, 29, 72, 0.14)"
                stroke="#e11d48"
                strokeWidth="1.6"
                strokeDasharray="3 2"
              />
              <text
                x="210"
                y="12"
                fontSize="6.8"
                fontWeight="bold"
                fill="#e11d48"
              >
                T-Wave Alert
              </text>
            </g>
          )}

          <path
            d={currentWavePath}
            fill="none"
            stroke={
              isIdle
                ? "#94a3b8"
                : activeBox.active
                  ? "#e11d48"
                  : isCompleted
                    ? "#052e6e"
                    : "#0284c7"
            }
            strokeWidth={isIdle ? "1.8" : "2.2"}
            strokeLinecap="round"
            style={{
              animationPlayState:
                wavePaused || isCompleted ? "paused" : "running",
              transition: "stroke 0.35s ease",
            }}
            className={isCompleted ? "" : "animate-ecg-loop"}
          />
        </svg>
      </div>

      {/* Anomaly Warnings Log */}
      {detectedWarnings.length > 0 && (
        <div className="grid md:grid-cols-2 gap-2.5">
          {detectedWarnings.map((warn) => (
            <div
              key={warn.id}
              className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-start gap-2.5 text-xs text-[#e11d48] animate-dash-card"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold block text-[11px] uppercase tracking-wide">
                  {warn.tag}
                </span>
                <span className="font-semibold">{warn.text}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pipeline Timeline */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        {ECG_TIMELINE_STEPS.map((st, idx) => {
          const isDone = runningStep > idx || isCompleted;
          const isCurrent = runningStep === idx && !isCompleted;
          return (
            <div
              key={st.step}
              className={`p-4 rounded-2xl border transition-all relative ${
                isDone
                  ? "bg-emerald-50/60 border-emerald-200"
                  : isCurrent
                    ? "bg-[#eef4fb] border-[#0284c7] shadow-xs"
                    : "bg-slate-50/70 border-slate-200/70"
              }`}
            >
              <div className="flex items-center gap-2.5 mb-2">
                <span
                  className={`w-7 h-7 rounded-full text-[11px] font-black flex items-center justify-center border-2 transition-all ${
                    isDone
                      ? "btn-landing-gradient text-white border-white"
                      : isCurrent
                        ? "bg-white text-[#0284c7] border-[#0284c7]"
                        : "bg-white text-slate-400 border-slate-200"
                  }`}
                >
                  {isDone ? "✓" : st.step}
                </span>
                <p className="text-xs font-extrabold text-[#052e6e]">
                  {st.title}
                </p>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {st.desc}
              </p>
            </div>
          );
        })}
      </div>

      {createdExamId && (
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
            <Activity className="w-4 h-4" />
            Saved permanently to {activePatient?.fullName} ({createdExamId})
          </span>
          <div className="flex items-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                navigate(`/doctor/patients/${activePatient?.patientId}`)
              }
            >
              Open Patient Profile
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() =>
                navigate(`/doctor/examinations/${createdExamId}`)
              }
            >
              Inspect & Finalize Report
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
