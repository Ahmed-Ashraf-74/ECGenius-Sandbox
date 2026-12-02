import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Sparkles, AlertCircle } from "lucide-react";
import Button from "../common/Button";
import type { UserRole } from "../../types/auth.types";
import { roleThemes, type AuthView, type RoleTheme } from "./loginRoleThemes";

interface LoginSignInViewProps {
  role: UserRole;
  current: RoleTheme;
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  showPassword: boolean;
  setShowPassword: React.Dispatch<React.SetStateAction<boolean>>;
  error: string | null;
  setError: (val: string | null) => void;
  isSubmitting: boolean;
  handleRoleChange: (newRole: UserRole) => void;
  handleFillDemo: () => void;
  handleSignInSubmit: (e: FormEvent) => void;
  setView: (view: AuthView) => void;
  setResetEmail: (val: string) => void;
  setResetSent: (val: boolean) => void;
}

export default function LoginSignInView({
  role,
  current,
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  error,
  setError,
  isSubmitting,
  handleRoleChange,
  handleFillDemo,
  handleSignInSubmit,
  setView,
  setResetEmail,
  setResetSent,
}: LoginSignInViewProps) {
  return (
              <>
                <div className="text-center">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-brand-navy)] tracking-tight">
                    Sign in to ECGenius
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm font-normal text-slate-500">
                    Select your role and access your clinical workspace.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-slate-100">
                  {(["patient", "doctor", "admin"] as UserRole[]).map((r) => {
                    const Icon = roleThemes[r].icon;
                    const active = role === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => handleRoleChange(r)}
                        className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                          active
                            ? "bg-white text-[var(--color-brand-navy)] shadow-sm"
                            : "text-slate-500 hover:text-[var(--color-brand-navy)]"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {roleThemes[r].label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between px-3.5 py-2 rounded-xl bg-[var(--color-brand-tint)] text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[var(--color-brand-navy)] font-normal">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--color-brand-blue)]" />
                    Demo {current.label} credentials
                  </span>
                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="font-bold text-[var(--color-brand-blue)] hover:text-[var(--color-brand-navy)] cursor-pointer"
                  >
                    Auto-Fill
                  </button>
                </div>

                {error && (
                  <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-[var(--color-brand-pulse)]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSignInSubmit} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-brand-navy)] mb-1.5">
                      Your email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={current.demoEmail}
                      className="w-full px-4 py-3 rounded-xl bg-slate-100/80 border border-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[var(--color-brand-blue)] focus:ring-4 focus:ring-sky-500/10 transition-all"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-[var(--color-brand-navy)]">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setResetEmail(email);
                          setResetSent(false);
                          setError(null);
                          setView("forgot");
                        }}
                        className="text-xs font-semibold text-[var(--color-brand-blue)] hover:text-[var(--color-brand-navy)] cursor-pointer"
                      >
                        Forgot?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full px-4 pr-11 py-3 rounded-xl bg-slate-100/80 border border-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[var(--color-brand-blue)] focus:ring-4 focus:ring-sky-500/10 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--color-brand-navy)] cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full rounded-xl mt-2"
                  >
                    {isSubmitting
                      ? "Verifying Credentials..."
                      : current.requires2FA
                        ? "Continue to 2FA Verification"
                        : `Continue as ${current.label}`}
                  </Button>
                </form>

                <p className="mt-6 text-center text-xs font-normal text-slate-500">
                  {role === "admin" ? (
                    "Administrator accounts are provisioned by system governance."
                  ) : (
                    <>
                      Don&apos;t have an account?{" "}
                      <Link
                        to={`/register?role=${role}`}
                        className="font-bold text-[var(--color-brand-blue)] hover:text-[var(--color-brand-navy)]"
                      >
                        {role === "doctor" ? "Request Activation" : "Sign up"}
                      </Link>
                    </>
                  )}
                </p>
              </>
  );
}
