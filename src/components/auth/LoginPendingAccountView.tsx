import { Clock, CheckCircle2 } from "lucide-react";
import Button from "../common/Button";
import type { AuthView } from "./loginRoleThemes";

interface LoginPendingAccountViewProps {
  email: string;
  setView: (view: AuthView) => void;
}

export default function LoginPendingAccountView({
  email,
  setView,
}: LoginPendingAccountViewProps) {
  return (
              <div className="text-center space-y-4 py-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                  <Clock className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-extrabold text-[var(--color-brand-navy)]">
                  Verification Pending
                </h2>
                <p className="text-xs sm:text-sm font-normal text-slate-600 leading-relaxed">
                  Your clinician activation request for <strong>{email}</strong>{" "}
                  is currently under review by an Administrator. You will be
                  notified once your medical license is verified.
                </p>
                <div className="rounded-xl bg-[var(--color-brand-tint)] p-3 text-xs font-normal text-[var(--color-brand-navy)] flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--color-brand-blue)]" />
                  <span>Estimated verification window: under 24 hours</span>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => setView("signin")}
                  className="w-full rounded-xl"
                >
                  Back to Sign In
                </Button>
              </div>
  );
}
