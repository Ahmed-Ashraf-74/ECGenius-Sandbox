import { createPortal } from "react-dom";
import { AlertTriangle, Trash2 } from "lucide-react";
import Button from "../../common/Button";
import type { PatientDto } from "../../../types/ecg.types";

interface DeletePatientConfirmModalProps {
  patient: PatientDto | null;
  isPending: boolean;
  onClose: () => void;
  onConfirm: (patientId: string) => void;
}

export default function DeletePatientConfirmModal({
  patient,
  isPending,
  onClose,
  onConfirm,
}: DeletePatientConfirmModalProps) {
  if (!patient) return null;

  return createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-[var(--color-brand-navy)]/15 backdrop-blur-[3px]"
              onClick={() => onClose()}
            />
            <div className="relative z-10 w-full max-w-md rounded-3xl bg-white border border-rose-200 p-6 shadow-2xl space-y-4 animate-dash-card">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-rose-50 text-[var(--color-brand-pulse)] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[var(--color-brand-navy)]">
                    Delete Patient Record?
                  </h3>
                  <p className="text-xs text-slate-500">
                    This action permanently removes the patient and all ECG
                    studies.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-1">
                <p className="font-extrabold text-[var(--color-brand-navy)]">
                  {patient.fullName} ({patient.patientId})
                </p>
                <p className="text-slate-500">
                  {patient.phoneNumber} •{" "}
                  {patient.examinationsCount} linked ECG examination(s)
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onClose()}
                  disabled={isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={isPending}
                  onClick={() =>
                    onConfirm(patient.patientId)
                  }
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {isPending
                    ? "Deleting..."
                    : "Confirm Permanent Delete"}
                </Button>
              </div>
            </div>
          </div>,
    document.body,
  );
}
