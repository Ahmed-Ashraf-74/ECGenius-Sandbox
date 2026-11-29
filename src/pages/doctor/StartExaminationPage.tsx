import { useState, useReducer, useEffect, useRef, type FormEvent, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import PatientFormModal from "../../components/doctor/PatientFormModal";
import AcquisitionSourceSelector, { type AcquisitionMode } from "../../components/doctor/AcquisitionSourceSelector";
import LiveEcgSimulationMonitor, { type ActiveBoxState, type LoggedWarning } from "../../components/doctor/LiveEcgSimulationMonitor";
import PatientSelectionStep from "../../components/doctor/examination-start/PatientSelectionStep";
import {
  IDLE_FLATLINE_PATH,
  NORMAL_WAVE_PATH,
  ABNORMAL_WAVE_PATH,
} from "../../components/doctor/examination-start/ecgWaveConstants";
import { ECG_TIMELINE_STEPS } from "../../components/doctor/ecgMonitorConstants";
import { usePatients } from "../../hooks/usePatients";
import { useCreateExamination } from "../../hooks/useExaminations";
import type { PatientDto } from "../../types/ecg.types";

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

  const matchingPatients = useMemo(
    () => patientsPage?.items ?? [],
    [patientsPage?.items],
  );

  const preselectedPatient = useMemo(
    () =>
      preselectedPatientId
        ? matchingPatients.find((p) => p.patientId === preselectedPatientId) ?? null
        : null,
    [preselectedPatientId, matchingPatients],
  );

  const activePatient = patientCleared
    ? null
    : (selectedPatient ?? preselectedPatient);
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
          tag: "Beat #2 • ST-Segment",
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
          tag: "Beat #3 • T-Wave",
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
        <h2 className="text-xl font-extrabold text-[var(--color-brand-navy)]">
          Start New 12-Lead ECG Examination
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Select or register a patient, choose your ECG acquisition method, and
          run real-time AI waveform analysis
        </p>
      </div>


      <PatientSelectionStep
        containerRef={searchContainerRef}
        activePatient={activePatient}
        search={patientSearch}
        dropdownOpen={searchDropdownOpen}
        matchingPatients={matchingPatients}
        onSearchChange={setPatientSearch}
        onDropdownOpenChange={setSearchDropdownOpen}
        onSelectPatient={handleSelectPatient}
        onClearPatient={handleClearSelectedPatient}
        onOpenNewPatientModal={() => setNewPatientModalOpen(true)}
      />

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
