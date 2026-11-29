import { z } from "zod";

export const UserRoleSchema = z.enum(["patient", "doctor", "admin"]);
export type UserRole = z.infer<typeof UserRoleSchema>;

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
