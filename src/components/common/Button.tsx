import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

export default function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 font-bold rounded-full transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary: "btn-landing-gradient text-white",
    secondary:
      "bg-white text-[var(--color-brand-navy)] border border-slate-200 hover:bg-sky-50 shadow-2xs",
    outline:
      "bg-transparent text-[var(--color-brand-navy)] border border-[var(--color-brand-navy)]/30 hover:border-[var(--color-brand-blue)] hover:text-[var(--color-brand-blue)]",
    ghost: "bg-slate-100 text-slate-700 hover:bg-slate-200",
    danger: "bg-[var(--color-brand-pulse)] text-white hover:bg-rose-700",
  };

  const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
    sm: "px-4 py-2 text-xs",
    md: "px-5 py-2.5 text-xs sm:text-sm",
    lg: "px-6 py-3 text-sm",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
