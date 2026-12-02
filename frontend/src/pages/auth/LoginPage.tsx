import {
  useState,
  useEffect,
  useRef,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Clock } from "lucide-react";
import { authService } from "../../services/api";
import { loginSchema, forgotPasswordSchema } from "../../schemas/auth.schema";
import type { UserRole } from "../../types/auth.types";
import { roleThemes, type AuthView } from "../../components/auth/loginRoleThemes";
import LoginBrandShowcase from "../../components/auth/LoginBrandShowcase";
import LoginSignInView from "../../components/auth/LoginSignInView";
import LoginTwoFactorView from "../../components/auth/LoginTwoFactorView";
import LoginForgotPasswordView from "../../components/auth/LoginForgotPasswordView";
import LoginPendingAccountView from "../../components/auth/LoginPendingAccountView";

export default function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionReason = searchParams.get("reason");

  const [manualRole, setRole] = useState<"patient" | "doctor" | "admin" | null>(null);
  const queryRoleParam = searchParams.get("role")?.toLowerCase();
  const role: "patient" | "doctor" | "admin" =
    manualRole ??
    (queryRoleParam === "patient" || queryRoleParam === "doctor" || queryRoleParam === "admin"
      ? queryRoleParam
      : "doctor");
  const [view, setView] = useState<AuthView>("signin");
  const [activeStep, setActiveStep] = useState<number>(0);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // 2FA State (Doctor & Admin only)
  const [otpDigits, setOtpDigits] = useState<string[]>([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Forgot Password State
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-cycle illuminated numbered cards every 1700ms
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 3);
    }, 1700);
    return () => clearInterval(timer);
  }, []);

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setActiveStep(0);
    setView("signin");
    setError(null);
    setSearchParams({ role: newRole });
  };

  const handleFillDemo = () => {
    if (!import.meta.env.DEV) return;
    setEmail(roleThemes[role].demoEmail);
    setPassword("ECGenius2026!");
    setError(null);
  };

  const handleSignInSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ role, email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Invalid credentials.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.login(parsed.data);
      if (res.accountStatus === "deactivated") {
        setError(
          "This account has been deactivated by an Administrator. Contact system governance to restore access.",
        );
        return;
      }
      if (res.accountStatus === "pending") {
        setView("pending");
        return;
      }
      if (res.requires2FA) {
        setOtpDigits(["", "", "", "", "", ""]);
        setView("2fa");
      } else {
        navigate(roleThemes[role].redirectPath);
      }
    } catch {
      setError("Unable to complete sign-in. Please verify your credentials.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    setError(null);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleFillOtp = () => {
    if (!import.meta.env.DEV) return;
    setOtpDigits(["4", "8", "2", "9", "1", "6"]);
    setError(null);
  };

  const handleVerify2FA = async (e: FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join("");
    if (code.length < 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }
    setIsSubmitting(true);
    try {
      await authService.verifyTwoFactor({
        role,
        email: email.trim() || roleThemes[role].demoEmail,
        code,
      });
      navigate(roleThemes[role].redirectPath);
    } catch {
      setError("Verification failed. Please check the 6-digit code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = forgotPasswordSchema.safeParse({ email: resetEmail });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please enter a valid email.");
      return;
    }
    await authService.requestPasswordReset(parsed.data.email);
    setResetSent(true);
  };

  const current = roleThemes[role];

  return (
    <div className="min-h-screen bg-[var(--color-brand-tint)] flex flex-col justify-center items-center px-4 sm:px-6 py-8">
      <div className="max-w-5xl w-full rounded-[2.5rem] bg-white shadow-[0_25px_80px_-20px_rgba(5,46,110,0.18)] p-4 sm:p-5 lg:p-4 grid lg:grid-cols-12 gap-6 items-stretch">
        <LoginBrandShowcase
          current={current}
          activeStep={activeStep}
          setActiveStep={setActiveStep}
        />

        {/* RIGHT AUTHENTICATION FLOW PANEL (Full width on mobile) */}
        <div className="lg:col-span-6 p-4 sm:p-8 lg:p-10 flex flex-col justify-center">
          {/* Mobile-Only Top Navigation Bar */}
          <div className="flex lg:hidden items-center justify-between pb-5 mb-5 border-b border-slate-100">
            <Link to="/" className="inline-flex items-center gap-2">
              <img
                src="/images/glass-heart.png"
                alt="ECGenius"
                className="w-7 h-7 object-contain"
              />
              <span className="text-lg font-black tracking-tight text-[var(--color-brand-navy)]">
                ECG<span className="text-[var(--color-brand-blue)]">enius</span>
              </span>
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-brand-navy)] bg-[var(--color-brand-tint)] px-3.5 py-1.5 rounded-full"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </Link>
          </div>

          <div className="max-w-sm w-full mx-auto">
            {sessionReason === "expired" && view === "signin" && (
              <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-amber-800">
                <Clock className="w-4 h-4 shrink-0 text-amber-600" />
                <span>
                  Your clinical session expired. Please sign in again to
                  continue.
                </span>
              </div>
            )}

            {view === "signin" && (
              <LoginSignInView
                role={role}
                current={current}
                email={email}
                setEmail={setEmail}
                password={password}
                setPassword={setPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                error={error}
                setError={setError}
                isSubmitting={isSubmitting}
                handleRoleChange={handleRoleChange}
                handleFillDemo={handleFillDemo}
                handleSignInSubmit={handleSignInSubmit}
                setView={setView}
                setResetEmail={setResetEmail}
                setResetSent={setResetSent}
              />
            )}

            {view === "2fa" && (
              <LoginTwoFactorView
                current={current}
                email={email}
                otpDigits={otpDigits}
                otpRefs={otpRefs}
                error={error}
                setError={setError}
                isSubmitting={isSubmitting}
                handleOtpChange={handleOtpChange}
                handleOtpKeyDown={handleOtpKeyDown}
                handleFillOtp={handleFillOtp}
                handleVerify2FA={handleVerify2FA}
                setView={setView}
              />
            )}

            {view === "forgot" && (
              <LoginForgotPasswordView
                current={current}
                resetEmail={resetEmail}
                setResetEmail={setResetEmail}
                resetSent={resetSent}
                error={error}
                setError={setError}
                handleForgotSubmit={handleForgotSubmit}
                setView={setView}
              />
            )}

            {view === "pending" && (
              <LoginPendingAccountView email={email} setView={setView} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
