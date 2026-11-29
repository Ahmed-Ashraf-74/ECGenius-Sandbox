import { Stethoscope, Activity, ShieldAlert } from "lucide-react";
import type { UserRole } from "../../types/auth.types";

export type AuthView = "signin" | "2fa" | "forgot" | "pending";

export interface StepCard {
  num: string;
  title: string;
}

export interface RoleTheme {
  id: UserRole;
  label: string;
  pillText: string;
  headline: string;
  subtext: string;
  demoEmail: string;
  redirectPath: string;
  requires2FA: boolean;
  icon: typeof Stethoscope;
  steps: StepCard[];
}

export const roleThemes: Record<UserRole, RoleTheme> = {
  patient: {
    id: "patient",
    label: "Patient",
    pillText: "Patient Companion Portal",
    headline: "Understand your Heart Health",
    subtext:
      "Access doctor-approved ECG summaries, AI explanations, and daily heart care habits.",
    demoEmail: "Samir.mahmoud@patient.health",
    redirectPath: "/patient",
    requires2FA: false,
    icon: Activity,
    steps: [
      { num: "1", title: "Read plain-language ECG results" },
      { num: "2", title: "Ask your medical AI companion" },
      { num: "3", title: "Track daily heart wellness habits" },
    ],
  },
  doctor: {
    id: "doctor",
    label: "Doctor",
    pillText: "Cardiology & Clinical Portal",
    headline: "Start your Clinical Triage",
    subtext:
      "Inspect 12-lead ECGs, XAI saliency maps, and critical arrhythmia alerts in one place.",
    demoEmail: "dr.ahmed@ecgenius.health",
    redirectPath: "/doctor",
    requires2FA: true,
    icon: Stethoscope,
    steps: [
      { num: "1", title: "Review priority red-alert cases" },
      { num: "2", title: "Inspect lead-level XAI heatmaps" },
      { num: "3", title: "Verify & sign clinical reports" },
    ],
  },
  admin: {
    id: "admin",
    label: "Admin",
    pillText: "Platform Governance & Admin Console",
    headline: "Govern Users & System Health",
    subtext:
      "Manage user accounts, RBAC permissions, immutable audit logs, and core platform services.",
    demoEmail: "admin@ecgenius.health",
    redirectPath: "/admin",
    requires2FA: true,
    icon: ShieldAlert,
    steps: [
      { num: "1", title: "Manage users & doctor activations" },
      { num: "2", title: "Configure RBAC roles & permissions" },
      { num: "3", title: "Monitor system health & audit logs" },
    ],
  },
};
