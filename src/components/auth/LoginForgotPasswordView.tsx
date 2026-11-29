import type { FormEvent } from "react";
import { ArrowLeft, AlertCircle, KeyRound, MailCheck } from "lucide-react";
import Button from "../common/Button";
import type { AuthView, RoleTheme } from "./loginRoleThemes";

interface LoginForgotPasswordViewProps {
  current: RoleTheme;
  resetEmail: string;
  setResetEmail: (val: string) => void;
  resetSent: boolean;
  error: string | null;
  setError: (val: string | null) => void;
  handleForgotSubmit: (e: FormEvent) => void;
  setView: (view: AuthView) => void;
}

export default function LoginForgotPasswordView({
  current,
  resetEmail,
  setResetEmail,
  resetSent,
  error,
  setError,
  handleForgotSubmit,
  setView,
}: LoginForgotPasswordViewProps) {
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
                  <KeyRound className="w-6 h-6 text-[var(--color-brand-blue)]" />
                </div>

                <h2 className="text-2xl font-extrabold text-[var(--color-brand-navy)] tracking-tight">
                  Reset Password
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm font-normal text-slate-500 leading-relaxed">
                  Enter your registered email address and we will send you a
                  secure password reset link.
                </p>

                {resetSent ? (
                  <div className="mt-5 rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                      <MailCheck className="w-5 h-5" />
                      <span>Reset Link Sent</span>
                    </div>
                    <p className="text-xs font-normal text-slate-600 leading-relaxed">
                      We sent recovery instructions to{" "}
                      <strong>{resetEmail}</strong>. Check your inbox to set a
                      new password.
                    </p>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => setView("signin")}
                      className="w-full rounded-xl mt-2"
                    >
                      Return to Sign In
                    </Button>
                  </div>
                ) : (
                  <>
                    {error && (
                      <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-[var(--color-brand-pulse)]">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <form
                      onSubmit={handleForgotSubmit}
                      className="mt-5 space-y-4"
                    >
                      <div>
                        <label className="block text-xs font-bold text-[var(--color-brand-navy)] mb-1.5">
                          Registered email
                        </label>
                        <input
                          type="email"
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          placeholder={current.demoEmail}
                          className="w-full px-4 py-3 rounded-xl bg-slate-100/80 border border-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[var(--color-brand-blue)] focus:ring-4 focus:ring-sky-500/10 transition-all"
                        />
                      </div>

                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        className="w-full rounded-xl"
                      >
                        Send Recovery Link
                      </Button>
                    </form>
                  </>
                )}
              </div>
  );
}
