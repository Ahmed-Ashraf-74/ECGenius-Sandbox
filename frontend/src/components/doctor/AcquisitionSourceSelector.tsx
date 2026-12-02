import type { FormEvent, RefObject } from "react";
import {
  Cpu,
  Image as ImageIcon,
  Radio,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import Button from "../common/Button";
import type { PatientDto } from "../../types/ecg.types";

export type AcquisitionMode = "image" | "device" | "file";

interface AcquisitionSourceSelectorProps {
  mode: AcquisitionMode;
  uploadedName: string;
  imagePreviewUrl: string | null;
  deviceId: string;
  activePatient: PatientDto | null;
  isRunning: boolean;
  isAnomalyPaused: boolean;
  runningStep: number;
  formRef?: RefObject<HTMLFormElement | null>;
  onModeChange: (mode: AcquisitionMode) => void;
  onFileSelect: (file: File | undefined) => void;
  onDeviceChange: (deviceId: string) => void;
  onSubmit: (e: FormEvent) => void;
}

export default function AcquisitionSourceSelector({
  mode,
  uploadedName,
  imagePreviewUrl,
  deviceId,
  activePatient,
  isRunning,
  isAnomalyPaused,
  runningStep,
  formRef,
  onModeChange,
  onFileSelect,
  onDeviceChange,
  onSubmit,
}: AcquisitionSourceSelectorProps) {
  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="text-xs font-extrabold uppercase tracking-wider text-[var(--color-brand-navy)]">
          Step 2 • Choose ECG Acquisition Method
        </label>

        <div className="w-full sm:w-auto grid grid-cols-1 sm:inline-flex gap-1.5 p-1.5 rounded-2xl sm:rounded-full bg-slate-100/90 border border-slate-200/80">
          <button
            type="button"
            onClick={() => onModeChange("image")}
            className={`px-3.5 py-2 rounded-xl sm:rounded-full text-xs font-bold inline-flex items-center justify-center sm:justify-start gap-1.5 transition cursor-pointer ${
              mode === "image"
                ? "btn-landing-gradient text-white shadow-xs"
                : "text-slate-600 hover:text-[var(--color-brand-navy)]"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            ECG Image Upload
          </button>
          <button
            type="button"
            onClick={() => onModeChange("device")}
            className={`px-3.5 py-2 rounded-xl sm:rounded-full text-xs font-bold inline-flex items-center justify-center sm:justify-start gap-1.5 transition cursor-pointer ${
              mode === "device"
                ? "btn-landing-gradient text-white shadow-xs"
                : "text-slate-600 hover:text-[var(--color-brand-navy)]"
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            Device Sync
          </button>
          <button
            type="button"
            onClick={() => onModeChange("file")}
            className={`px-3.5 py-2 rounded-xl sm:rounded-full text-xs font-bold inline-flex items-center justify-center sm:justify-start gap-1.5 transition cursor-pointer ${
              mode === "file"
                ? "btn-landing-gradient text-white shadow-xs"
                : "text-slate-600 hover:text-[var(--color-brand-navy)]"
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            WFDB / CSV File
          </button>
        </div>
      </div>

      {mode === "image" && (
        <div className="grid md:grid-cols-12 gap-4 items-center">
          <label
            className={`${
              imagePreviewUrl ? "md:col-span-7" : "md:col-span-12"
            } flex flex-col items-center justify-center rounded-2xl sm:rounded-3xl border-2 border-dashed border-sky-300 bg-[var(--color-surface)] hover:bg-[var(--color-brand-tint)] transition p-6 cursor-pointer text-center`}
          >
            <ImageIcon className="w-9 h-9 text-[var(--color-brand-blue)] mb-2" />
            <span className="text-sm font-extrabold text-[var(--color-brand-navy)]">
              {uploadedName || "Upload 12-Lead ECG Image (PNG, JPG, WEBP)"}
            </span>
            <span className="text-xs text-slate-400 mt-1">
              AI waveform digitizer extracts all 12 leads automatically
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onFileSelect(e.target.files?.[0])}
            />
          </label>

          {imagePreviewUrl && (
            <div className="md:col-span-5 rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 p-2.5">
              <img
                src={imagePreviewUrl}
                alt="Uploaded ECG preview"
                className="w-full max-h-40 object-contain rounded-xl"
              />
            </div>
          )}
        </div>
      )}

      {mode === "device" && (
        <div className="grid md:grid-cols-2 gap-4 items-center">
          <div>
            <label className="block text-xs font-bold text-[var(--color-brand-navy)] mb-1.5">
              Connected 12-Lead ECG Hardware Unit
            </label>
            <select
              value={deviceId}
              onChange={(e) => onDeviceChange(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-100/80 text-xs sm:text-sm font-semibold text-slate-800"
            >
              <option>ECG-500HZ-04 (CardioLink Pro • Online)</option>
              <option>ECG-500HZ-02 (Ward B Mobile Cart • Online)</option>
              <option>ECG-500HZ-07 (ICU Telemetry Station • Online)</option>
            </select>
          </div>
          <div className="rounded-2xl bg-[var(--color-brand-tint)] border border-sky-200 p-4 flex items-center gap-3">
            <Cpu className="w-6 h-6 text-[var(--color-brand-blue)] shrink-0" />
            <div className="text-xs">
              <p className="font-extrabold text-[var(--color-brand-navy)]">
                12/12 Electrodes Calibrated at 500Hz
              </p>
              <p className="text-slate-500 mt-0.5">
                Low-noise baseline filter active • Ready for direct capture
              </p>
            </div>
          </div>
        </div>
      )}

      {mode === "file" && (
        <label className="flex flex-col items-center justify-center rounded-2xl sm:rounded-3xl border-2 border-dashed border-sky-300 bg-[var(--color-surface)] hover:bg-[var(--color-brand-tint)] transition p-6 cursor-pointer text-center">
          <UploadCloud className="w-9 h-9 text-[var(--color-brand-blue)] mb-2" />
          <span className="text-sm font-extrabold text-[var(--color-brand-navy)]">
            {uploadedName || "Select WFDB (.dat/.hea) or Raw CSV Signal File"}
          </span>
          <span className="text-xs text-slate-400 mt-1">
            Supports PhysioNet PTB-XL / MIT-BIH 12-lead digital signal formats
          </span>
          <input
            type="file"
            accept=".dat,.hea,.csv,.json"
            className="hidden"
            onChange={(e) => onFileSelect(e.target.files?.[0])}
          />
        </label>
      )}

      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-500">
          Target Patient:{" "}
          <strong className="text-[var(--color-brand-navy)]">
            {activePatient?.fullName || "Please select a patient above"}
          </strong>
        </span>

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={!activePatient || isRunning}
        >
          <Sparkles className="w-4 h-4 text-sky-200" />
          {isRunning
            ? isAnomalyPaused
              ? "Inspecting Flagged Beat..."
              : `Scanning Waveforms (${Math.min(runningStep + 1, 4)}/4)...`
            : activePatient
              ? `Run AI Analysis for ${activePatient.fullName.split(" ")[0]}`
              : "Select a Patient to Start"}
        </Button>
      </div>
    </form>
  );
}
