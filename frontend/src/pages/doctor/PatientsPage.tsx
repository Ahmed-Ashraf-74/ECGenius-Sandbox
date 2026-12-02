import { useState } from "react";
import {
  Search,
  UserPlus,
  AlertCircle,
  Users,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import Button from "../../components/common/Button";
import PatientFormModal from "../../components/doctor/PatientFormModal";
import PatientsTableSection from "../../components/doctor/patients/PatientsTableSection";
import DeletePatientConfirmModal from "../../components/doctor/patients/DeletePatientConfirmModal";
import { usePatients, useDeletePatient } from "../../hooks/usePatients";
import type {
  PatientDto,
  PatientProfileStatus,
  ClinicalRiskLevel,
} from "../../types/ecg.types";

export default function PatientsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    PatientProfileStatus | "All"
  >("All");
  const [riskFilter, setRiskFilter] = useState<ClinicalRiskLevel | "All">(
    "All",
  );
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<PatientDto | null>(null);
  const [deletingPatient, setDeletingPatient] = useState<PatientDto | null>(
    null,
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const { data: rawData, isLoading, isError, error, refetch, isFetching } = usePatients({
    search,
    status: statusFilter,
    risk: riskFilter,
    page,
    pageSize,
  });

  
  const data = rawData
    ? Array.isArray(rawData)
      ? {
          items: rawData.slice((page - 1) * pageSize, page * pageSize),
          totalCount: rawData.length,
          page,
          totalPages: Math.max(1, Math.ceil(rawData.length / pageSize)),
        }
      : {
          items: rawData.items ?? [],
          totalCount: rawData.totalCount ?? (rawData.items?.length ?? 0),
          page: rawData.page ?? page,
          totalPages: rawData.totalPages ?? 1,
        }
    : null;

  const baseDeleteMutation = useDeletePatient();
  const deleteMutation = {
    ...baseDeleteMutation,
    mutate: (patientId: string) =>
      baseDeleteMutation.mutate(patientId, {
        onSuccess: () => {
          handleToast(
            `Deleted patient "${deletingPatient?.fullName}" and all linked ECG records.`,
          );
          setDeletingPatient(null);
        },
      }),
  };

  const handleOpenCreate = () => {
    setEditingPatient(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (patient: PatientDto) => {
    setEditingPatient(patient);
    setModalOpen(true);
  };

  function handleToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-dash-card">
      {toastMsg && (
        <div className="rounded-2xl bg-emerald-600 text-white px-5 py-3.5 shadow-lg flex items-center justify-between text-sm font-semibold">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5" />
            <span>{toastMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--color-brand-navy)] tracking-tight">
            Patients Directory
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Search, filter, register, edit, delete, and inspect longitudinal
            12-lead ECG histories & PDF reports.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={handleOpenCreate}
          className="w-full sm:w-auto justify-center"
        >
          <UserPlus className="w-4 h-4 text-sky-200" />
          Add New Patient
        </Button>
      </div>

      {/* Search & Filter Bar */}
      <div className="rounded-2xl sm:rounded-3xl bg-white p-3.5 sm:p-5 border border-slate-200/80 shadow-xs grid sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, ID, email, or phone..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-slate-100/80 border border-transparent text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[var(--color-brand-blue)]"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as PatientProfileStatus | "All");
              setPage(1);
            }}
            className="w-full px-4 py-2.5 rounded-full bg-slate-100/80 text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:bg-white focus:border-[var(--color-brand-blue)]"
          >
            <option value="All">Status: All Profiles</option>
            <option value="Active">Active</option>
            <option value="Incomplete">Incomplete</option>
            <option value="Archived">Archived</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={riskFilter}
            onChange={(e) => {
              setRiskFilter(e.target.value as ClinicalRiskLevel | "All");
              setPage(1);
            }}
            className="w-full px-4 py-2.5 rounded-full bg-slate-100/80 text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:bg-white focus:border-[var(--color-brand-blue)]"
          >
            <option value="All">Risk: All Levels</option>
            <option value="Critical">Critical Alert</option>
            <option value="Moderate">Moderate</option>
            <option value="Normal">Normal</option>
          </select>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="rounded-3xl bg-white border border-slate-200/80 p-8 space-y-4">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-14 rounded-2xl bg-slate-100 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="rounded-3xl bg-white border border-rose-200 p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-[var(--color-brand-pulse)] flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-[var(--color-brand-navy)]">
            Unable to Load Patient Records
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {(error as Error)?.message ||
              "A network error occurred while fetching patient records."}
          </p>
          <Button variant="primary" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4" />
            Retry Query
          </Button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && data && data.items.length === 0 && (
        <div className="rounded-3xl bg-white border border-slate-200/80 p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[var(--color-brand-tint)] text-[var(--color-brand-blue)] flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-[var(--color-brand-navy)]">
            No Matching Patients Found
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Clear your search or filters, or register a new patient record.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
                setRiskFilter("All");
                setPage(1);
              }}
            >
              Reset Filters
            </Button>
            <Button variant="primary" size="sm" onClick={handleOpenCreate}>
              <UserPlus className="w-4 h-4" />
              Register Patient
            </Button>
          </div>
        </div>
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <PatientsTableSection
          items={data.items}
          totalCount={data.totalCount}
          page={data.page}
          totalPages={data.totalPages}
          isFetching={isFetching}
          onPageChange={setPage}
          onEdit={handleOpenEdit}
          onRequestDelete={setDeletingPatient}
        />
      )}

      <PatientFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingPatient={editingPatient}
        onSuccessMessage={handleToast}
      />

      <DeletePatientConfirmModal
        patient={deletingPatient}
        isPending={deleteMutation.isPending}
        onClose={() => setDeletingPatient(null)}
        onConfirm={(patientId) => deleteMutation.mutate(patientId)}
      />
    </div>
  );
}
