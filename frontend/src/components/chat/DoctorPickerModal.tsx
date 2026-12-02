import { useState } from "react";
import { createPortal } from "react-dom";
import { Star, X } from "lucide-react";
import Button from "../common/Button";
import { AVAILABLE_DOCTORS } from "../../services/clinicalMockService";

interface DoctorPickerModalProps {
  isOpen: boolean;
  guestSimulation: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSelectDoctor: (doctorId: string) => void;
}

export default function DoctorPickerModal({
  isOpen,
  guestSimulation,
  isSubmitting,
  onClose,
  onSelectDoctor,
}: DoctorPickerModalProps) {
  const [doctorSortBy, setDoctorSortBy] = useState<"rating" | "price">("rating");

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[var(--color-brand-navy)]/15 backdrop-blur-[3px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-xl rounded-3xl bg-white border border-sky-200 p-6 shadow-2xl space-y-4 animate-dash-card max-h-[88vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-[var(--color-brand-navy)]">
              Choose Your Cardiologist
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Compare verified patient ratings, clinical experience, and
              consultation fees.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-100">
          <span className="text-[11px] font-bold text-slate-500 px-2">
            Sort specialists by:
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDoctorSortBy("rating")}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                doctorSortBy === "rating"
                  ? "btn-landing-gradient text-white"
                  : "bg-white text-slate-600 border border-slate-200"
              }`}
            >
              • Highest Rated
            </button>
            <button
              type="button"
              onClick={() => setDoctorSortBy("price")}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                doctorSortBy === "price"
                  ? "btn-landing-gradient text-white"
                  : "bg-white text-slate-600 border border-slate-200"
              }`}
            >
              Lowest Price (EGP)
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {[...AVAILABLE_DOCTORS]
            .sort((a, b) => {
              const priceA =
                !guestSimulation && a.isPrimaryForCurrentPatient
                  ? 0
                  : guestSimulation
                    ? 300
                    : a.feeEgp;
              const priceB =
                !guestSimulation && b.isPrimaryForCurrentPatient
                  ? 0
                  : guestSimulation
                    ? 300
                    : b.feeEgp;
              if (doctorSortBy === "rating") {
                return b.rating - a.rating;
              }
              return priceA - priceB;
            })
            .map((doc) => {
              const isFree =
                !guestSimulation && doc.isPrimaryForCurrentPatient;
              const price = isFree
                ? 0
                : guestSimulation
                  ? 300
                  : doc.feeEgp || 250;

              return (
                <div
                  key={doc.doctorId}
                  className="rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--color-brand-blue)] hover:bg-[var(--color-surface-chat)] transition"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-extrabold text-[var(--color-brand-navy)]">
                        {doc.fullName}
                      </p>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-extrabold border border-amber-200/70">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {doc.rating.toFixed(2)} ({doc.reviewsCount})
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-slate-700">
                      {doc.specialty}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {doc.hospital} • {doc.experienceYears} yrs exp •{" "}
                      {doc.responseTimeLabel}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                    <div className="text-left sm:text-right">
                      <span
                        className={`text-sm font-black ${
                          isFree ? "text-emerald-600" : "text-[var(--color-brand-navy)]"
                        }`}
                      >
                        {isFree ? "FREE" : `${price} EGP`}
                      </span>
                      <p className="text-[10px] text-slate-400">
                        {isFree
                          ? "Assigned Primary Doctor"
                          : "Per consultation"}
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => onSelectDoctor(doc.doctorId)}
                    >
                      {isFree ? "Open Chat" : `Book • ${price} EGP`}
                    </Button>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
