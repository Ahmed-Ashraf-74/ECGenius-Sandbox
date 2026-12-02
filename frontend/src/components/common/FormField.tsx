import type { ReactNode } from "react";

interface FormFieldProps {
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}

export default function FormField({
  label,
  error,
  className = "",
  children,
}: FormFieldProps) {
  return (
    <div className={className}>
      <label className="block text-xs font-bold text-[var(--color-brand-navy)] mb-1">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-[11px] font-medium text-[var(--color-brand-pulse)]">
          {error}
        </p>
      )}
    </div>
  );
}
