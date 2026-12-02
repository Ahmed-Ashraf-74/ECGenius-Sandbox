import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { authService } from "../services/api";
import { registerSchema } from "../schemas/auth.schema";

export type RegisterRole = "patient" | "doctor";

function parseRegisterRole(rawRole: string | null): RegisterRole {
  return rawRole?.toLowerCase() === "doctor" ? "doctor" : "patient";
}

export function useRegisterForm() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const role = parseRegisterRole(searchParams.get("role"));

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [medicalLicense, setMedicalLicense] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleRoleChange = (newRole: RegisterRole) => {
    setError(null);
    setSubmittedSuccess(false);
    setSearchParams({ role: newRole });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = registerSchema.safeParse({
      role,
      fullName,
      email,
      phone,
      medicalLicense,
      hospitalName,
      password,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your inputs.");
      return;
    }

    try {
      const res = await authService.register(parsed.data);
      if (res.status === "pending_approval") {
        setSubmittedSuccess(true);
      } else {
        navigate("/patient");
      }
    } catch {
      setError("Registration failed. Please try again.");
    }
  };

  return {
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
  };
}
