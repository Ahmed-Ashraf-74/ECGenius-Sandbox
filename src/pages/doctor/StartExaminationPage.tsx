import { useState, useReducer, useEffect, useRef, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Search,
  UserPlus,
  UserCheck,
  X,
} from "lucide-react";
import Button from "../../components/common/Button";
import PatientAvatar from "../../components/common/PatientAvatar";
import PatientFormModal from "../../components/doctor/PatientFormModal";
import AcquisitionSourceSelector, { type AcquisitionMode } from "../../components/doctor/AcquisitionSourceSelector";
import LiveEcgSimulationMonitor, { ECG_TIMELINE_STEPS, type ActiveBoxState, type LoggedWarning } from "../../components/doctor/LiveEcgSimulationMonitor";
import { usePatients } from "../../hooks/usePatients";
import { useCreateExamination } from "../../hooks/useExaminations";
import type { PatientDto } from "../../types/ecg.types";

// Ø®Ø· Ø§Ø³ØªØ§Ù†Ø¯Ø¨Ø§ÙŠ Ù‡Ø§Ø¯Ø¦ Ù‚Ø¨Ù„ Ø¨Ø¯Ø¡ Ø§Ù„ÙØ­Øµ (No active ECG recording)
const IDLE_FLATLINE_PATH =
  "M0 32 L65 32 L72 30 L78 34 L84 32 L155 32 L162 30 L168 34 L174 32 L245 32 L252 30 L258 34 L264 32 L300 32";

const NORMAL_WAVE_PATH =
  "M0 30 L25 30 Q32 22 38 30 L44 35 L50 10 L56 42 L62 30 Q72 23 82 30 L115 30 Q122 22 128 30 L134 35 L140 10 L146 42 L152 30 Q162 23 172 30 L205 30 Q212 22 218 30 L224 35 L230 10 L236 42 L242 30 Q252 23 262 30 L300 30";

const ABNORMAL_WAVE_PATH =
  "M0 30 L20 30 Q28 20 35 30 L42 37 L49 6 L56 47 L63 23 Q74 13 85 30 L115 30 Q123 20 130 30 L137 37 L144 6 L151 47 L158 23 Q169 13 180 30 L210 30 Q218 20 225 30 L232 37 L239 6 L246 47 L253 23 Q264 13 275 30 L300 30";


interface PipelineState {
  runningStep: number;
  createdExamId: string | null;
  toastMsg: string | null;
  wavePaused: boolean;
  activeBox: ActiveBoxState;
  detectedWarnings: LoggedWarning[];
}

type PipelineAction =
  | { type: "SET_STEP"; step: number }
  | { type: "SET_CREATED_EXAM"; examId: string | null }
  | { type: "SET_TOAST"; msg: string | null }
  | { type: "SET_WAVE_PAUSED"; paused: boolean }
  | { type: "SET_ACTIVE_BOX"; box: ActiveBoxState }
  | { type: "SET_WARNINGS"; warnings: LoggedWarning[] };

function pipelineReducer(state: PipelineState, action: PipelineAction): PipelineState {
  switch (action.type) {
    case "SET_STEP":
      return { ...state, runningStep: action.step };
    case "SET_CREATED_EXAM":
      return { ...state, createdExamId: action.examId };
    case "SET_TOAST":
      return { ...state, toastMsg: action.msg };
    case "SET_WAVE_PAUSED":
      return { ...state, wavePaused: action.paused };
    case "SET_ACTIVE_BOX":
      return { ...state, activeBox: action.box };
    case "SET_WARNINGS":
      return { ...state, detectedWarnings: action.warnings };
  }
}

export default function StartExaminationPage() {
  const [searchParams] = useSearchParams();
  const preselectedPatientId = searchParams.get("patientId");

  const [mode, setMode] = useState<AcquisitionMode>("image");
  const [patientSearch, setPatientSearch] = useState("");
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientDto | null>(
    null,
  );
  const [patientCleared, setPatientCleared] = useState(false);
  const [newPatientModalOpen, setNewPatientModalOpen] = useState(false);

  const [deviceId, setDeviceId] = useState("ECG-500HZ-04 (CardioLink Pro)");
  const [uploadedName, setUploadedName] = useState("");
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const [pipeline, dispatchPipeline] = useReducer(pipelineReducer, {
    runningStep: -1,
    createdExamId: null,
    toastMsg: null,
    wavePaused: false,
    activeBox: { active: false, boxX: 112, boxLabel: "ST-Anomaly" },
    detectedWarnings: [],
  });
  const { runningStep, createdExamId, toastMsg, wavePaused, activeBox, detectedWarnings } = pipeline;
  const setRunningStep = (step: number) => dispatchPipeline({ type: "SET_STEP", step });
  const setCreatedExamId = (examId: string | null) =>
    dispatchPipeline({ type: "SET_CREATED_EXAM", examId });
  const setToastMsg = (msg: string | null) => dispatchPipeline({ type: "SET_TOAST", msg });
  const setWavePaused = (val: boolean | ((prev: boolean) => boolean)) =>
    dispatchPipeline({
      type: "SET_WAVE_PAUSED",
      paused: typeof val === "function" ? val(pipeline.wavePaused) : val,
    });
  const setActiveBox = (val: ActiveBoxState | ((prev: ActiveBoxState) => ActiveBoxState)) =>
    dispatchPipeline({
      type: "SET_ACTIVE_BOX",
      box: typeof val === "function" ? val(pipeline.activeBox) : val,
    });
  const setDetectedWarnings = (val: LoggedWarning[] | ((prev: LoggedWarning[]) => LoggedWarning[])) =>
    dispatchPipeline({
      type: "SET_WARNINGS",
      warnings: typeof val === "function" ? val(pipeline.detectedWarnings) : val,
    });

  const timeoutsRef = useRef<number[]>([]);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  const clearPipelineTimers = () => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  };

  useEffect(() => {
    return () => clearPipelineTimers();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const createExamMutation = useCreateExamination();
  const { data: patientsPage } = usePatients({ search: patientSearch, pageSize: 50 });

  const matchingPatients = patientsPage?.items || [];

  useEffect(() => {
    if (
      preselectedPatientId &&
      matchingPatients.length > 0 &&
      !selectedPatient &&
      !patientCleared
    ) {
      const found = matchingPatients.find(
        (p) => p.patientId === preselectedPatientId,
      );
      if (found) {
        setSelectedPatient(found);
      }
    }
  }, [preselectedPatientId, matchingPatients, selectedPatient, patientCleared]);

  const activePatient = patientCleared ? null : selectedPatient;
  const isCompleted = Boolean(createdExamId);
  const isRunning = runningStep >= 0 && !isCompleted;
  const isIdle = runningStep === -1 && !isCompleted;

  const handleClearSelectedPatient = () => {
    setSelectedPatient(null);
    setPatientCleared(true);
    setPatientSearch("");
    setSearchDropdownOpen(true);
  };

  const handleSelectPatient = (p: PatientDto) => {
    setSelectedPatient(p);
    setPatientCleared(false);
    setPatientSearch("");
    setSearchDropdownOpen(false);
  };

  const handleImageSelect = (file?: File) => {
    if (!file) return;
    setUploadedName(file.name);
    if (file.type.startsWith("image/")) {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
      const url = URL.createObjectURL(file);
      setImagePreviewUrl(url);
    } else {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
      setImagePreviewUrl(null);
    }
  };

  const scheduleStep = (delayMs: number, fn: () => void) => {
    const id = window.setTimeout(fn, delayMs);
    timeoutsRef.current.push(id);
  };

  const handleRunPipeline = (e: FormEvent) => {
    e.preventDefault();
    if (!activePatient) return;

    clearPipelineTimers();
    setCreatedExamId(null);
    setWavePaused(false);
    setActiveBox({ active: false, boxX: 112, boxLabel: "" });
    setDetectedWarnings([]);

    setRunningStep(0);

    scheduleStep(1300, () => {
      setRunningStep(1);
    });

    scheduleStep(2300, () => {
      setWavePaused(true);
      setActiveBox({
        active: true,
        boxX: 112,
        boxLabel: "ST-Elevation",
      });
      setDetectedWarnings((prev) => [
        ...prev,
        {
          id: "warn-1",
          tag: "Beat #2 â€¢ ST-Segment",
          text: "Abnormal ST-segment elevation detected in precordial cycle #2.",
        },
      ]);
    });

    scheduleStep(4300, () => {
      setActiveBox((prev) => ({ ...prev, active: false }));
      setWavePaused(false);
      setRunningStep(2);
    });

    scheduleStep(5500, () => {
      setWavePaused(true);
      setActiveBox({
        active: true,
        boxX: 206,
        boxLabel: "T-Wave Inversion",
      });
      setDetectedWarnings((prev) => [
        ...prev,
        {
          id: "warn-2",
          tag: "Beat #3 â€¢ T-Wave",
          text: "Secondary T-wave repolarization anomaly flagged in cycle #3.",
        },
      ]);
    });

    scheduleStep(7400, () => {
      setActiveBox((prev) => ({ ...prev, active: false }));
      setWavePaused(false);
      setRunningStep(3);
    });

    scheduleStep(8600, async () => {
      setWavePaused(true);
      setRunningStep(ECG_TIMELINE_STEPS.length);

      const sourceLabel =
        mode === "device"
          ? deviceId
          : mode === "image"
            ? `ECG Image (${uploadedName || "12lead_scan.png"})`
            : `WFDB File (${uploadedName || "record_500hz.dat"})`;

      const created = await createExamMutation.mutateAsync({
        patientId: activePatient.patientId,
        sourceLabel,
      });
      setCreatedExamId(created.examinationId);
    });
  };

  const currentWavePath = isIdle
    ? IDLE_FLATLINE_PATH
    : detectedWarnings.length > 0 || isCompleted
      ? ABNORMAL_WAVE_PATH
      : NORMAL_WAVE_PATH;

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-dash-card">
      {toastMsg && (
        <div className="rounded-2xl bg-emerald-600 text-white px-5 py-3.5 shadow-lg flex items-center gap-2 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div>
        <h2 className="text-xl font-extrabold text-[#052e6e]">
          Start New 12-Lead ECG Examination
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Select or register a patient, choose your ECG acquisition method, and
          run real-time AI waveform analysis
        </p>
      </div>

      {/* 1. Ø´Ø±ÙŠØ· Ø§Ù„Ø¨Ø­Ø« Ù…Ø¹ Ø¥Ù…ÙƒØ§Ù†ÙŠØ© Ø¥Ø²Ø§Ù„Ø© Ø§Ù„Ù…Ø±ÙŠØ¶ Ø§Ù„Ù…Ø®ØªØ§Ø± + Ø²Ø± Ø¥Ø¶Ø§ÙØ© Ù…Ø±ÙŠØ¶ Ø¬Ø¯ÙŠØ¯ */}
      <div className="rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-extrabold uppercase tracking-wider text-[#052e6e]">
            Step 1 â€¢ Select or Register Patient
          </label>
          {activePatient ? (
            <span className="text-[11px] font-bold text-slate-400">
              ID:{" "}
              <strong className="text-[#052e6e]">
                {activePatient.patientId}
              </strong>{" "}
              â€¢ {activePatient.phoneNumber}
            </span>
          ) : (
            <span className="text-[11px] font-bold text-amber-600">
              No patient selected yet
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div ref={searchContainerRef} className="relative flex-1">
            <div
              onClick={() => setSearchDropdownOpen(true)}
              className={`w-full min-h-[46px] pl-11 pr-10 py-1.5 rounded-full flex items-center flex-wrap gap-2 transition cursor-text ${
                searchDropdownOpen
                  ? "bg-white border border-[#0284c7] ring-2 ring-sky-100"
                  : "bg-slate-100/80 border border-transparent hover:border-sky-200"
              }`}
            >
              <Search className="w-4 h-4 text-[#0284c7] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />

              {/* Ø´Ø§Ø±Ø© Ø§Ù„Ù…Ø±ÙŠØ¶ Ø§Ù„Ù…Ù„ÙˆÙ†Ø© Ù…Ø¹ Ø²Ø± Ø¥Ø²Ø§Ù„Ø© Ø§Ù„Ù…Ø±ÙŠØ¶ (X) */}
              {activePatient && (
                <span className="btn-landing-gradient inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full text-xs font-extrabold text-white shadow-2xs">
                  <UserCheck className="w-3.5 h-3.5 text-sky-200" />
                  <span>{activePatient.fullName}</span>
                  <span className="text-[10px] text-sky-200 font-semibold">
                    ({activePatient.patientId})
                  </span>
                  <button
                    type="button"
                    title="Remove selected patient"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClearSelectedPatient();
                    }}
                    className="ml-1 w-4 h-4 rounded-full bg-white/20 hover:bg-rose-500 text-white flex items-center justify-center transition cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              <input
                type="text"
                value={patientSearch}
                onFocus={() => setSearchDropdownOpen(true)}
                onClick={() => setSearchDropdownOpen(true)}
                onChange={(e) => {
                  setPatientSearch(e.target.value);
                  setSearchDropdownOpen(true);
                }}
                placeholder={
                  activePatient
                    ? "Search another patient..."
                    : "Click to browse patients or search by name / ID..."
                }
                className="flex-1 min-w-[150px] bg-transparent text-xs sm:text-sm font-semibold text-[#052e6e] placeholder:text-slate-400 focus:outline-none py-1"
              />
            </div>

            {patientSearch && (
              <button
                type="button"
                onClick={() => setPatientSearch("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {searchDropdownOpen && (
              <div className="absolute left-0 right-0 top-full mt-2 z-30 rounded-3xl bg-white border border-sky-200 shadow-xl p-3 max-h-64 overflow-y-auto space-y-1.5 animate-dash-card">
                <div className="px-2 py-1 flex items-center justify-between text-[11px] font-bold text-slate-400">
                  <span>
                    Showing {matchingPatients.slice(0, 6).length} of{" "}
                    {matchingPatients.length} patients
                  </span>
                  <button
                    type="button"
                    onClick={() => setSearchDropdownOpen(false)}
                    className="text-[#0284c7] hover:underline cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {matchingPatients.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">
                    No patients match "{patientSearch}". Click "Add New Patient"
                    to register.
                  </p>
                ) : (
                  matchingPatients.slice(0, 6).map((p) => {
                    const isSelected = activePatient?.patientId === p.patientId;
                    return (
                      <button
                        key={p.patientId}
                        type="button"
                        onClick={() => handleSelectPatient(p)}
                        className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl text-left transition cursor-pointer ${
                          isSelected
                            ? "bg-[#eef4fb] border border-[#0284c7]"
                            : "hover:bg-slate-50 border border-transparent"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <PatientAvatar
                            name={p.fullName}
                            gender={p.gender}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#052e6e] truncate">
                              {p.fullName}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {p.patientId} â€¢ {p.phoneNumber} â€¢ {p.age} yrs
                            </p>
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            isSelected
                              ? "btn-landing-gradient text-white"
                              : "bg-white border border-slate-200 text-[#052e6e]"
                          }`}
                        >
                          {isSelected ? "Selected" : "Select"}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => setNewPatientModalOpen(true)}
            className="shrink-0"
          >
            <UserPlus className="w-4 h-4 text-sky-200" />
            Add New Patient
          </Button>
        </div>
      </div>

      {/* 2. Ø·Ø±ÙŠÙ‚Ø© Ø§Ù„ÙØ­Øµ */}
      <AcquisitionSourceSelector
        mode={mode}
        uploadedName={uploadedName}
        imagePreviewUrl={imagePreviewUrl}
        deviceId={deviceId}
        activePatient={activePatient}
        isRunning={isRunning}
        isAnomalyPaused={activeBox.active}
        runningStep={runningStep}
        onModeChange={setMode}
        onFileSelect={handleImageSelect}
        onDeviceChange={setDeviceId}
        onSubmit={handleRunPipeline}
      />

      <LiveEcgSimulationMonitor
        isIdle={isIdle}
        isCompleted={isCompleted}
        wavePaused={wavePaused}
        activeBox={activeBox}
        currentWavePath={currentWavePath}
        detectedWarnings={detectedWarnings}
        runningStep={runningStep}
        createdExamId={createdExamId}
        activePatient={activePatient}
      />

      <PatientFormModal
        isOpen={newPatientModalOpen}
        onClose={() => setNewPatientModalOpen(false)}
        onPatientSaved={(saved) => handleSelectPatient(saved)}
        onSuccessMessage={(msg) => {
          setToastMsg(msg);
          setTimeout(() => setToastMsg(null), 4000);
        }}
      />
    </div>
  );
}
