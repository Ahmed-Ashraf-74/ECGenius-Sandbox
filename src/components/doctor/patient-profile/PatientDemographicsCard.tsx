import { Mail, Phone, Droplet, MapPin } from "lucide-react";
import PatientAvatar from "../../common/PatientAvatar";
import { formatClinicalDate } from "../../../utils/dateFormatters";
import type { PatientDto } from "../../../types/ecg.types";

interface PatientDemographicsCardProps {
  patient: PatientDto;
}

export default function PatientDemographicsCard({ patient }: PatientDemographicsCardProps) {
  return (
      <div className="rounded-[2rem] bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <PatientAvatar
              name={patient.fullName}
              gender={patient.gender}
              size="lg"
            />
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-extrabold text-[var(--color-brand-navy)]">
                  {patient.fullName}
                </h1>
                <span className="px-3 py-0.5 rounded-full bg-[var(--color-brand-tint)] text-[var(--color-brand-blue)] text-xs font-bold">
                  {patient.patientId}
                </span>
                <span className="px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                  {patient.profileStatus}
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">
                {patient.age} years old • {patient.gender} • Registered{" "}
                {formatClinicalDate(patient.createdAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-50 space-y-1">
            <span className="text-slate-400 font-semibold flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[var(--color-brand-blue)]" /> Email
            </span>
            <p className="font-bold text-[var(--color-brand-navy)] truncate">{patient.email}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 space-y-1">
            <span className="text-slate-400 font-semibold flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[var(--color-brand-blue)]" /> Phone
            </span>
            <p className="font-bold text-[var(--color-brand-navy)]">{patient.phoneNumber}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 space-y-1">
            <span className="text-slate-400 font-semibold flex items-center gap-1.5">
              <Droplet className="w-3.5 h-3.5 text-[var(--color-brand-pulse)]" /> Blood & DOB
            </span>
            <p className="font-bold text-[var(--color-brand-navy)]">
              {patient.bloodType || "N/A"} • {patient.dateOfBirth}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 space-y-1">
            <span className="text-slate-400 font-semibold flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[var(--color-brand-blue)]" /> Address
            </span>
            <p className="font-bold text-[var(--color-brand-navy)] truncate">
              {patient.address || "Not provided"}
            </p>
          </div>
        </div>
      </div>
  );
}
