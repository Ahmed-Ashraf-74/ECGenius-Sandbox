import { z } from "zod";

export const BACKEND_ROLES = ["Patient", "Doctor", "Admin"] as const;
export type BackendRole = (typeof BACKEND_ROLES)[number];

export type UserRole = "patient" | "doctor" | "admin";

export function normalizeRole(raw: unknown): UserRole | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  if (normalized === "patient" || normalized === "doctor" || normalized === "admin") {
    return normalized;
  }
  return null;
}

export function toBackendRole(role: UserRole): BackendRole {
  if (role === "doctor") return "Doctor";
  if (role === "admin") return "Admin";
  return "Patient";
}

export const UserRoleSchema = z.preprocess(
  (val) => (typeof val === "string" ? val.trim().toLowerCase() : val),
  z.enum(["patient", "doctor", "admin"]),
);

export const AuthSessionSchema = z.object({
  role: UserRoleSchema,
  email: z.string().email(),
  fullName: z.string().optional(),
  token: z.string().min(1),
  verified2FA: z.boolean(),
  loggedInAt: z.string(),
});

export type AuthSession = z.infer<typeof AuthSessionSchema>;

export interface LoginPayload {
  role: UserRole;
  email: string;
  password: string;
}

export interface RegisterPayload {
  role: "patient" | "doctor";
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  medicalLicense?: string;
  hospitalName?: string;
}

export const SESSION_STORAGE_KEY = "ecgenius_session";
