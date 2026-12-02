import { Activity, Stethoscope } from "lucide-react";
import type { RegisterRole } from "../../hooks/useRegisterForm";

interface RegisterRoleSwitchProps {
  role: RegisterRole;
  onRoleChange: (role: RegisterRole) => void;
}

export default function RegisterRoleSwitch({
  role,
  onRoleChange,
}: RegisterRoleSwitchProps) {
  return (
    <div className="mt-5 grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-slate-100">
      <button
        type="button"
        onClick={() => onRoleChange("patient")}
        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
          role === "patient"
            ? "bg-white text-[var(--color-brand-navy)] shadow-sm"
            : "text-slate-500 hover:text-[var(--color-brand-navy)]"
        }`}
      >
        <Activity className="w-3.5 h-3.5" />
        Patient Account
      </button>

      <button
        type="button"
        onClick={() => onRoleChange("doctor")}
        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
          role === "doctor"
            ? "bg-white text-[var(--color-brand-navy)] shadow-sm"
            : "text-slate-500 hover:text-[var(--color-brand-navy)]"
        }`}
      >
        <Stethoscope className="w-3.5 h-3.5" />
        Doctor Activation
      </button>
    </div>
  );
}
