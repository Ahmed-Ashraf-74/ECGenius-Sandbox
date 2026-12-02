import { createPortal } from "react-dom";
import { UserPlus, UserCog, X, AlertCircle } from "lucide-react";
import Button from "../common/Button";
import FormField from "../common/FormField";
import PatientAddressFields from "./patient-form/PatientAddressFields";
import {
  BLOOD_TYPES,
  type PatientFormValues,
} from "../../schemas/patient.schema";
import { usePatientForm } from "../../hooks/usePatientForm";
import type { PatientDto } from "../../types/ecg.types";

interface PatientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingPatient?: PatientDto | null;
  onSuccessMessage?: (msg: string) => void;
  onPatientSaved?: (patient: PatientDto) => void;
}

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 text-sm text-slate-800 focus:outline-none focus:bg-white focus:border focus:border-[var(--color-brand-blue)]";

export default function PatientFormModal({
  isOpen,
  onClose,
  editingPatient,
  onSuccessMessage,
  onPatientSaved,
}: PatientFormModalProps) {
  const {
    formData,
    setFormData,
    country,
    governorate,
    setGovernorate,
    streetDetail,
    setStreetDetail,
    selectedCountryObj,
    fieldErrors,
    serverError,
    isSubmitting,
    handleCountryChange,
    handleSubmit,
  } = usePatientForm({
    isOpen,
    editingPatient,
    onClose,
    onSuccessMessage,
    onPatientSaved,
  });

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[var(--color-brand-navy)]/15 backdrop-blur-[3px] transition-opacity"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-2xl rounded-[2rem] bg-white shadow-2xl border border-slate-200/80 overflow-hidden animate-dash-card">
        <div className="btn-landing-gradient px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              {editingPatient ? (
                <UserCog className="w-5 h-5 text-sky-200" />
              ) : (
                <UserPlus className="w-5 h-5 text-sky-200" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">
                {editingPatient
                  ? "Edit Patient Profile"
                  : "Register New Patient"}
              </h2>
              <p className="text-xs text-sky-100/85">
                Unique Patient ID, Phone & Email • Ready for Backend API sync
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 max-h-[82vh] overflow-y-auto"
        >
          {serverError && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-center gap-2 text-xs font-bold text-[var(--color-brand-pulse)]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Full Name *" error={fieldErrors.fullName}>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                placeholder="e.g. Omar Hassan Mahmoud"
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField
              label="Email Address (Unique) *"
              error={fieldErrors.email}
            >
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="patient@example.com"
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField
              label={`Phone Number (${selectedCountryObj.dialCode}) *`}
              error={fieldErrors.phoneNumber}
            >
              <input
                type="text"
                value={formData.phoneNumber}
                onChange={(e) =>
                  setFormData({ ...formData, phoneNumber: e.target.value })
                }
                placeholder={`${selectedCountryObj.dialCode} 100 000 0000`}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Date of Birth *" error={fieldErrors.dateOfBirth}>
              <input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfBirth: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Gender *">
              <select
                value={formData.gender}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    gender: e.target.value as PatientFormValues["gender"],
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 text-sm text-slate-800"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </FormField>

            <FormField label="Blood Type">
              <select
                value={formData.bloodType || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    bloodType: e.target.value as PatientFormValues["bloodType"],
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 text-sm text-slate-800"
              >
                <option value="">Not specified</option>
                {BLOOD_TYPES.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </FormField>

            <PatientAddressFields
              country={country}
              governorate={governorate}
              streetDetail={streetDetail}
              selectedCountryObj={selectedCountryObj}
              onCountryChange={handleCountryChange}
              onGovernorateChange={setGovernorate}
              onStreetDetailChange={setStreetDetail}
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Saving Record..."
                : editingPatient
                  ? "Save Changes"
                  : "Create Patient"}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
