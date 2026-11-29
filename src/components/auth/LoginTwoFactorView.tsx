import type { FormEvent, KeyboardEvent, MutableRefObject } from "react";
import { ArrowLeft, Sparkles, AlertCircle, ShieldCheck } from "lucide-react";
import Button from "../common/Button";
import type { AuthView, RoleTheme } from "./loginRoleThemes";

interface LoginTwoFactorViewProps {
  current: RoleTheme;
  email: string;
  otpDigits: string[];
  otpRefs: MutableRefObject<Array<HTMLInputElement | null>>;
  error: string | null;
  setError: (val: string | null) => void;
  isSubmitting: boolean;
  handleOtpChange: (index: number, value: string) => void;
  handleOtpKeyDown: (index: number, e: KeyboardEvent<HTMLInputElement>) => void;
  handleFillOtp: () => void;
  handleVerify2FA: (e: FormEvent) => void;
  setView: (view: AuthView) => void;
}

export default function LoginTwoFactorView({
  current,
  email,
  otpDigits,
  otpRefs,
  error,
  setError,
  isSubmitting,
  handleOtpChange,
  handleOtpKeyDown,
  handleFillOtp,
  handleVerify2FA,
  setView,
}: LoginTwoFactorViewProps) {
  return (
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setView("signin");
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[var(--color-brand-navy)] mb-5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Sign In
                </button>

                <div className="w-11 h-11 rounded-2xl bg-[var(--color-brand-tint)] text-[var(--color-brand-navy)] flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6 text-[var(--color-brand-blue)]" />
                </div>

                <h2 className="text-2xl font-extrabold text-[var(--color-brand-navy)] tracking-tight">
                  Two-Factor Verification
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm font-normal text-slate-500 leading-relaxed">
                  Enter the 6-digit security code sent to{" "}
                  <strong className="text-[var(--color-brand-navy)]">
                    {email || current.demoEmail}
                  </strong>{" "}
                  to unlock the {current.label} workspace.
                </p>

                <div className="mt-4 flex items-center justify-between px-3.5 py-2 rounded-xl bg-[var(--color-brand-tint)] text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[var(--color-brand-navy)] font-normal">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--color-brand-blue)]" />
                    Demo 6-digit security code
                  </span>
                  <button
                    type="button"
                    onClick={handleFillOtp}
                    className="font-bold text-[var(--color-brand-blue)] hover:text-[var(--color-brand-navy)] cursor-pointer"
                  >
                    Auto-Fill OTP
                  </button>
                </div>

                {error && (
                  <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-[var(--color-brand-pulse)]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleVerify2FA} className="mt-5 space-y-5">
                  <div className="grid grid-cols-6 gap-2">
                    {otpDigits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => {
                          otpRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        className="h-12 text-center text-lg font-extrabold font-mono rounded-xl bg-slate-100/90 border border-transparent text-[var(--color-brand-navy)] focus:outline-none focus:bg-white focus:border-[var(--color-brand-blue)] focus:ring-4 focus:ring-sky-500/10 transition-all"
                      />
                    ))}
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full rounded-xl"
                  >
                    {isSubmitting
                      ? "Verifying Code..."
                      : `Verify & Enter ${current.label} Portal`}
                  </Button>
                </form>

                <p className="mt-5 text-center text-xs font-normal text-slate-500">
                  Didn&apos;t receive a code?{" "}
                  <button
                    type="button"
                    onClick={handleFillOtp}
                    className="font-bold text-[var(--color-brand-blue)] hover:text-[var(--color-brand-navy)] cursor-pointer"
                  >
                    Resend Code
                  </button>
                </p>
              </div>
  );
}
