import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Button from "../common/Button";

interface RegisterSuccessCardProps {
  fullName: string;
  medicalLicense: string;
  email: string;
}

export default function RegisterSuccessCard({
  fullName,
  medicalLicense,
  email,
}: RegisterSuccessCardProps) {
  return (
    <div className="mt-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-3">
      <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
      <h3 className="text-base font-extrabold text-[var(--color-brand-navy)]">
        Activation Request Submitted
      </h3>
      <p className="text-xs font-normal text-slate-600 leading-relaxed">
        Thank you, <strong>{fullName}</strong>. Our Technical Support team is
        verifying license <strong>{medicalLicense}</strong> and will notify{" "}
        <strong>{email}</strong> shortly.
      </p>
      <Link to="/login?role=doctor" className="inline-block pt-2">
        <Button variant="primary" size="sm" className="rounded-xl">
          Return to Doctor Sign In
        </Button>
      </Link>
    </div>
  );
}
