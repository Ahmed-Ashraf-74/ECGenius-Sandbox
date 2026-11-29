import type { RefObject } from "react";
import { Search, UserPlus, UserCheck, X } from "lucide-react";
import Button from "../../common/Button";
import PatientAvatar from "../../common/PatientAvatar";
import type { PatientDto } from "../../../types/ecg.types";

interface PatientSelectionStepProps {
  containerRef: RefObject<HTMLDivElement | null>;
  activePatient: PatientDto | null;
  search: string;
  dropdownOpen: boolean;
  matchingPatients: PatientDto[];
  onSearchChange: (val: string) => void;
  onDropdownOpenChange: (open: boolean) => void;
  onSelectPatient: (patient: PatientDto) => void;
  onClearPatient: () => void;
  onOpenNewPatientModal: () => void;
}

export default function PatientSelectionStep({
  containerRef,
  activePatient,
  search,
  dropdownOpen,
  matchingPatients,
  onSearchChange,
  onDropdownOpenChange,
  onSelectPatient,
  onClearPatient,
  onOpenNewPatientModal,
}: PatientSelectionStepProps) {
  return (
      <div className="rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-extrabold uppercase tracking-wider text-[var(--color-brand-navy)]">
            Step 1 • Select or Register Patient
          </label>
          {activePatient ? (
            <span className="text-[11px] font-bold text-slate-400">
              ID:{" "}
              <strong className="text-[var(--color-brand-navy)]">
                {activePatient.patientId}
              </strong>{" "}
              • {activePatient.phoneNumber}
            </span>
          ) : (
            <span className="text-[11px] font-bold text-amber-600">
              No patient selected yet
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div ref={containerRef} className="relative flex-1">
            <div
              onClick={() => onDropdownOpenChange(true)}
              className={`w-full min-h-[46px] pl-11 pr-10 py-1.5 rounded-full flex items-center flex-wrap gap-2 transition cursor-text ${
                dropdownOpen
                  ? "bg-white border border-[var(--color-brand-blue)] ring-2 ring-sky-100"
                  : "bg-slate-100/80 border border-transparent hover:border-sky-200"
              }`}
            >
              <Search className="w-4 h-4 text-[var(--color-brand-blue)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />

              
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
                      onClearPatient();
                    }}
                    className="ml-1 w-4 h-4 rounded-full bg-white/20 hover:bg-rose-500 text-white flex items-center justify-center transition cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              <input
                type="text"
                value={search}
                onFocus={() => onDropdownOpenChange(true)}
                onClick={() => onDropdownOpenChange(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  onDropdownOpenChange(true);
                }}
                placeholder={
                  activePatient
                    ? "Search another patient..."
                    : "Click to browse patients or search by name / ID..."
                }
                className="flex-1 min-w-[150px] bg-transparent text-xs sm:text-sm font-semibold text-[var(--color-brand-navy)] placeholder:text-slate-400 focus:outline-none py-1"
              />
            </div>

            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {dropdownOpen && (
              <div className="absolute left-0 right-0 top-full mt-2 z-30 rounded-3xl bg-white border border-sky-200 shadow-xl p-3 max-h-64 overflow-y-auto space-y-1.5 animate-dash-card">
                <div className="px-2 py-1 flex items-center justify-between text-[11px] font-bold text-slate-400">
                  <span>
                    Showing {matchingPatients.slice(0, 6).length} of{" "}
                    {matchingPatients.length} patients
                  </span>
                  <button
                    type="button"
                    onClick={() => onDropdownOpenChange(false)}
                    className="text-[var(--color-brand-blue)] hover:underline cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {matchingPatients.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">
                    No patients match "{search}". Click "Add New Patient"
                    to register.
                  </p>
                ) : (
                  matchingPatients.slice(0, 6).map((p) => {
                    const isSelected = activePatient?.patientId === p.patientId;
                    return (
                      <button
                        key={p.patientId}
                        type="button"
                        onClick={() => onSelectPatient(p)}
                        className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl text-left transition cursor-pointer ${
                          isSelected
                            ? "bg-[var(--color-brand-tint)] border border-[var(--color-brand-blue)]"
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
                            <p className="text-xs font-extrabold text-[var(--color-brand-navy)] truncate">
                              {p.fullName}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {p.patientId} • {p.phoneNumber} • {p.age} yrs
                            </p>
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            isSelected
                              ? "btn-landing-gradient text-white"
                              : "bg-white border border-slate-200 text-[var(--color-brand-navy)]"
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
            onClick={() => onOpenNewPatientModal()}
            className="shrink-0"
          >
            <UserPlus className="w-4 h-4 text-sky-200" />
            Add New Patient
          </Button>
        </div>
      </div>
  );
}
