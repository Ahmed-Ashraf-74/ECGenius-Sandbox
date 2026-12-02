import { Link } from "react-router-dom";
import { ArrowLeft, AlertCircle } from "lucide-react";
import RegisterBrandPanel from "../../components/auth/RegisterBrandPanel";
import RegisterRoleSwitch from "../../components/auth/RegisterRoleSwitch";
import RegisterSuccessCard from "../../components/auth/RegisterSuccessCard";
import RegisterFormFields from "../../components/auth/RegisterFormFields";
import { useRegisterForm } from "../../hooks/useRegisterForm";

export default function RegisterPage() {
  const {
    role,
    fullName,
    setFullName,
    email,
    setEmail,
    phone,
    setPhone,
    medicalLicense,
    setMedicalLicense,
    hospitalName,
    setHospitalName,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    error,
    submittedSuccess,
    handleRoleChange,
    handleSubmit,
  } = useRegisterForm();

  return (
    <div className="min-h-screen bg-[var(--color-brand-tint)] flex flex-col justify-center items-center px-4 sm:px-6 py-8">
      <div className="max-w-5xl w-full rounded-[2.5rem] bg-white shadow-[0_25px_80px_-20px_rgba(5,46,110,0.18)] p-4 sm:p-5 lg:p-4 grid lg:grid-cols-12 gap-6 items-stretch">
        <RegisterBrandPanel role={role} />

        {/* RIGHT REGISTRATION FORM (Full width on mobile) */}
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
            <div className="text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-brand-navy)] tracking-tight">
                {role === "doctor" ? "Doctor Activation" : "Join Us"}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm font-normal text-slate-500">
                Choose your account type to get started with ECGenius.
              </p>
            </div>

            <RegisterRoleSwitch role={role} onRoleChange={handleRoleChange} />

            {submittedSuccess ? (
              <RegisterSuccessCard
                fullName={fullName}
                medicalLicense={medicalLicense}
                email={email}
              />
            ) : (
              <>
                {error && (
                  <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-[var(--color-brand-pulse)]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <RegisterFormFields
                  role={role}
                  fullName={fullName}
                  onFullNameChange={setFullName}
                  phone={phone}
                  onPhoneChange={setPhone}
                  email={email}
                  onEmailChange={setEmail}
                  medicalLicense={medicalLicense}
                  onMedicalLicenseChange={setMedicalLicense}
                  hospitalName={hospitalName}
                  onHospitalNameChange={setHospitalName}
                  password={password}
                  onPasswordChange={setPassword}
                  showPassword={showPassword}
                  onToggleShowPassword={() => setShowPassword((prev) => !prev)}
                  onSubmit={handleSubmit}
                />

                <p className="mt-5 text-center text-xs font-normal text-slate-500">
                  Already have an account?{" "}
                  <Link
                    to={`/login?role=${role}`}
                    className="font-bold text-[var(--color-brand-blue)] hover:text-[var(--color-brand-navy)]"
                  >
                    Log in
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
