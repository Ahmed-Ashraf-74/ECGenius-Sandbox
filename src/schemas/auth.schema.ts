import { z } from "zod";
import { UserRoleSchema } from "../types/auth.types";

export const loginSchema = z.object({
  role: UserRoleSchema,
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long."),
});

export const registerSchema = z
  .object({
    role: z.enum(["patient", "doctor"]),
    fullName: z
      .string()
      .trim()
      .min(3, "Please enter your full name (at least 3 characters)."),
    email: z.string().trim().email("Please enter a valid email address."),
    phone: z.string().trim().optional(),
    medicalLicense: z.string().trim().optional(),
    hospitalName: z.string().trim().optional(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long."),
  })
  .superRefine((data, ctx) => {
    if (
      data.role === "doctor" &&
      (!data.medicalLicense || data.medicalLicense.length < 4)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["medicalLicense"],
        message: "Please enter your valid Medical Syndicate / License ID.",
      });
    }
  });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter the email address associated with your account."),
});
