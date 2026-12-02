import { Link } from "react-router-dom";
import { Edit3, Eye, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import PatientAvatar from "../../common/PatientAvatar";
import type {
  PatientDto,
  PatientProfileStatus,
  ClinicalRiskLevel,
} from "../../../types/ecg.types";

const RISK_BADGE: Record<ClinicalRiskLevel, string> = {
  Critical: "bg-rose-50 text-[var(--color-brand-pulse)] border-rose-200",
  Moderate: "bg-amber-50 text-amber-700 border-amber-200",
  Normal: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const STATUS_BADGE: Record<PatientProfileStatus, string> = {
  Active: "bg-sky-50 text-[var(--color-brand-blue)] border-sky-200",
  Incomplete: "bg-amber-50 text-amber-700 border-amber-200",
  Archived: "bg-slate-100 text-slate-500 border-slate-200",
};

interface PatientsTableSectionProps {
  items: PatientDto[];
  totalCount: number;
  page: number;
  totalPages: number;
  isFetching: boolean;
  onPageChange: (updater: (prev: number) => number) => void;
  onEdit: (patient: PatientDto) => void;
  onRequestDelete: (patient: PatientDto) => void;
}

export default function PatientsTableSection({
  items,
  totalCount,
  page,
  totalPages,
  isFetching,
  onPageChange,
  onEdit,
  onRequestDelete,
}: PatientsTableSectionProps) {
  return (
        <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          {/* Mobile Card List (No horizontal scroll) */}
          <div className="md:hidden divide-y divide-slate-100">
            {items.map((patient: PatientDto) => (
              <div key={patient.patientId} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PatientAvatar
                      name={patient.fullName}
                      gender={patient.gender}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/doctor/patients/${patient.patientId}`}
                        className="font-bold text-sm text-[var(--color-brand-navy)] hover:text-[var(--color-brand-blue)] transition block truncate"
                      >
                        {patient.fullName}
                      </Link>
                      <p className="text-[11px] text-slate-400 truncate">
                        {patient.patientId} • {patient.phoneNumber}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      RISK_BADGE[patient.latestRiskLevel]
                    }`}
                  >
                    {patient.latestRiskLevel}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                  <span className="font-semibold text-slate-800">{patient.age} yrs</span>
                  <span>• {patient.gender}</span>
                  {patient.bloodType && (
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-[var(--color-brand-navy)]">
                      {patient.bloodType}
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      STATUS_BADGE[patient.profileStatus]
                    }`}
                  >
                    {patient.profileStatus}
                  </span>
                  <span className="ml-auto font-bold text-[var(--color-brand-navy)]">
                    {patient.examinationsCount} ECGs
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <Link
                    to={`/doctor/patients/${patient.patientId}`}
                    className="btn-landing-gradient inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-full text-[11px] font-bold"
                  >
                    <Eye className="w-3 h-3" />
                    Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => onEdit(patient)}
                    className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 text-[11px] font-bold transition cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDelete(patient)}
                    className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-full bg-rose-50 text-[var(--color-brand-pulse)] border border-rose-200/80 hover:bg-[var(--color-brand-pulse)] hover:text-white text-[11px] font-bold transition cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Patient</th>
                  <th className="py-3.5 px-4">Demographics</th>
                  <th className="py-3.5 px-4">Profile Status</th>
                  <th className="py-3.5 px-4">Latest Triage</th>
                  <th className="py-3.5 px-4">ECGs</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {items.map((patient: PatientDto) => (
                  <tr
                    key={patient.patientId}
                    className="hover:bg-[var(--color-brand-tint)]/50 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <PatientAvatar
                          name={patient.fullName}
                          gender={patient.gender}
                          size="sm"
                        />
                        <div>
                          <Link
                            to={`/doctor/patients/${patient.patientId}`}
                            className="font-bold text-[var(--color-brand-navy)] hover:text-[var(--color-brand-blue)] transition"
                          >
                            {patient.fullName}
                          </Link>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {patient.patientId} • {patient.phoneNumber}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-slate-600">
                      <span className="font-semibold text-slate-800">
                        {patient.age} yrs
                      </span>{" "}
                      • {patient.gender}
                      {patient.bloodType && (
                        <span className="ml-2 px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-bold text-[var(--color-brand-navy)]">
                          {patient.bloodType}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold border ${
                          STATUS_BADGE[patient.profileStatus]
                        }`}
                      >
                        {patient.profileStatus}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold border ${
                          RISK_BADGE[patient.latestRiskLevel]
                        }`}
                      >
                        {patient.latestRiskLevel}
                      </span>
                    </td>

                    <td className="py-4 px-4 font-bold text-[var(--color-brand-navy)]">
                      {patient.examinationsCount}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <Link
                          to={`/doctor/patients/${patient.patientId}`}
                          className="btn-landing-gradient inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Profile
                        </Link>
                        <button
                          type="button"
                          onClick={() => onEdit(patient)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold transition cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDelete(patient)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-50 text-[var(--color-brand-pulse)] border border-rose-200/80 hover:bg-[var(--color-brand-pulse)] hover:text-white text-xs font-bold transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-5 py-4 bg-slate-50/70 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Showing{" "}
              <strong className="text-[var(--color-brand-navy)]">{items.length}</strong> of{" "}
              <strong className="text-[var(--color-brand-navy)]">{totalCount}</strong>{" "}
              patients {isFetching && "• Updating..."}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-slate-200 font-bold text-[var(--color-brand-navy)] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <span className="font-bold text-[var(--color-brand-navy)] px-2">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-slate-200 font-bold text-[var(--color-brand-navy)] disabled:opacity-40 cursor-pointer"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
  );
}
