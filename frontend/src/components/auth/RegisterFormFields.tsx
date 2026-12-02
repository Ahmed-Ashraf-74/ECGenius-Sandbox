import type { FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import Button from "../common/Button";
import FormField from "../common/FormField";
import type { RegisterRole } from "../../hooks/useRegisterForm";

interface RegisterFormFieldsProps {
  role: RegisterRole;
  fullName: string;
  onFullNameChange: (val: string) => void;
  phone: string;
  onPhoneChange: (val: string) => void;
  email: string;
  onEmailChange: (val: string) => void;
  medicalLicense: string;
  onMedicalLicenseChange: (val: string) => void;
  hospitalName: string;
  onHospitalNameChange: (val: string) => void;
  password: string;
  onPasswordChange: (val: string) => void;
  showPassword: boolean;
  onToggleShowPassword: () => void;
  onSubmit: (e: FormEvent) => void;
}

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 border border-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[var(--color-brand-blue)] transition-all";

export default function RegisterFormFields({
  role,
  fullName,
  onFullNameChange,
  phone,
  onPhoneChange,
  email,
  onEmailChange,
  medicalLicense,
  onMedicalLicenseChange,
  hospitalName,
  onHospitalNameChange,
  password,
  onPasswordChange,
  showPassword,
  onToggleShowPassword,
  onSubmit,
}: RegisterFormFieldsProps) {
  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-3.5">
      <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
        <FormField label="Full Name">
          <input
            type="text"
            value={fullName}
            onChange={(e) => onFullNameChange(e.target.value)}
            placeholder={
              role === "doctor" ? "Dr. Ahmed Ashraf" : "Samir Mahmoud"
            }
            className={INPUT_CLASS}
          />
        </FormField>

        <FormField label="Phone Number">
          <input
            type="tel"
            value={phone}
            onChange={(e) => onPhoneChange(e.target.value)}
            placeholder="+20 100 000 0000"
            className={INPUT_CLASS}
          />
        </FormField>
      </div>

      <FormField label="Email Address">
        <input
          type="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder={
            role === "doctor" ? "dr.ahmed@hospital.org" : "samir@patient.health"
          }
          className={INPUT_CLASS}
        />
      </FormField>

      {role === "doctor" && (
        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
          <FormField label="Medical License ID">
            <input
              type="text"
              value={medicalLicense}
              onChange={(e) => onMedicalLicenseChange(e.target.value)}
              placeholder="EG-MED-94821"
              className={INPUT_CLASS}
            />
          </FormField>

          <FormField label="Hospital / Clinic">
            <input
              type="text"
              value={hospitalName}
              onChange={(e) => onHospitalNameChange(e.target.value)}
              placeholder="Cairo Heart Center"
              className={INPUT_CLASS}
            />
          </FormField>
        </div>
      )}

      <div>
        <label className="block text-xs font-bold text-[var(--color-brand-navy)] mb-1">
          Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            placeholder="••••••••••••"
            className="w-full px-3.5 pr-10 py-2.5 rounded-xl bg-slate-100/80 border border-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[var(--color-brand-blue)] transition-all"
          />
          <button
            type="button"
            onClick={onToggleShowPassword}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--color-brand-navy)] cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
        <p className="mt-1 text-[11px] font-normal text-slate-400">
          At least 8 characters with uppercase, lowercase, and numbers.
        </p>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full rounded-xl mt-1"
      >
        {role === "doctor" ? "Submit Activation Request" : "Continue"}
      </Button>
    </form>
  );
}
