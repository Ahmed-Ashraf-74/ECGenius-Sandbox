import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import {
  AuthSessionSchema,
  SESSION_STORAGE_KEY,
  normalizeRole,
  toBackendRole,
  type AuthSession,
  type LoginPayload,
  type RegisterPayload,
  type UserRole,
} from "../types/auth.types";

export type { UserRole, AuthSession, LoginPayload, RegisterPayload };
export { normalizeRole, toBackendRole };

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5255/api";

export const APP_NAME = import.meta.env.VITE_APP_NAME || "ECGenius";

export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === "true";

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  traceId?: string;
  errors?: Record<string, string[]>;
}

export class ApiProblemError extends Error {
  status: number;
  title: string;
  detail?: string;
  traceId?: string;
  validationErrors: Record<string, string[]>;

  constructor(problem: ProblemDetails, fallbackStatus = 500) {
    const validationErrors = problem.errors ?? {};
    const flattenedFieldMessages = Object.entries(validationErrors)
      .flatMap(([field, messages]) =>
        (Array.isArray(messages) ? messages : [String(messages)]).map((msg) =>
          field ? `${field}: ${msg}` : msg,
        ),
      );

    const title = problem.title || "Request Failed";
    const summary =
      flattenedFieldMessages.length > 0
        ? flattenedFieldMessages.join(" • ")
        : problem.detail || title;

    super(summary);
    this.name = "ApiProblemError";
    this.status = problem.status ?? fallbackStatus;
    this.title = title;
    this.detail = problem.detail;
    this.traceId = problem.traceId;
    this.validationErrors = validationErrors;
  }
}

export function parseProblemDetails(error: unknown): ApiProblemError {
  if (error instanceof ApiProblemError) return error;

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const data = error.response?.data;

    if (data && typeof data === "object") {
      const payload = data as ProblemDetails;
      if (payload.title || payload.detail || payload.errors || payload.status) {
        return new ApiProblemError(payload, status || 500);
      }
    }

    if (typeof data === "string" && data.trim().length > 0) {
      return new ApiProblemError(
        {
          title: error.response?.statusText || "Server Error",
          detail: data.trim(),
          status: status || 500,
        },
        status || 500,
      );
    }

    return new ApiProblemError(
      {
        title: status === 0 ? "Network Unavailable" : "Unexpected API Error",
        detail:
          status === 0
            ? "Unable to reach the ECGenius backend service. Verify that the API server is running."
            : error.message,
        status: status || 503,
      },
      status || 503,
    );
  }

  if (error instanceof Error) {
    return new ApiProblemError({ title: "Application Error", detail: error.message }, 500);
  }

  return new ApiProblemError({ title: "Unknown Error", detail: "An unexpected error occurred." }, 500);
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json, application/problem+json",
  },
});

export function getStoredSession(): AuthSession | null {
  const raw = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    const result = AuthSessionSchema.safeParse(parsed);
    if (!result.success) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return result.data;
  } catch {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return null;
  }
}

export function saveSession(session: AuthSession): void {
  const normalized = normalizeRole(session.role) ?? "patient";
  localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify({ ...session, role: normalized }),
  );
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_STORAGE_KEY);
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const session = getStoredSession();
  if (session?.token && config.headers) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      clearSession();
      if (window.location.pathname !== "/login") {
        window.location.href = "/login?reason=expired";
      }
    }
    return Promise.reject(parseProblemDetails(error));
  },
);

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function resolveDefaultDisplayName(role: UserRole): string {
  if (role === "doctor") return "Dr. Ahmed Ashraf";
  if (role === "admin") return "System Admin";
  return "Mahmoud Abdel-Rahman";
}

function normalizeSessionPayload(rawSession: AuthSession): AuthSession {
  const role = normalizeRole(rawSession.role) ?? "patient";
  return { ...rawSession, role };
}

export const authService = {
  async login(payload: LoginPayload): Promise<{
    requires2FA: boolean;
    accountStatus: "active" | "pending" | "deactivated";
    session?: AuthSession;
  }> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post("/auth/login", {
        ...payload,
        role: toBackendRole(payload.role),
      });
      if (data?.session) {
        data.session = normalizeSessionPayload(data.session);
      }
      return data;
    }

    await delay(400);

    if (payload.email.toLowerCase().includes("deactivated")) {
      return { requires2FA: false, accountStatus: "deactivated" };
    }

    if (
      payload.role === "doctor" &&
      payload.email.toLowerCase().includes("pending")
    ) {
      return { requires2FA: false, accountStatus: "pending" };
    }

    const requires2FA = payload.role === "doctor" || payload.role === "admin";
    const session: AuthSession = {
      role: payload.role,
      email: payload.email.trim(),
      fullName: resolveDefaultDisplayName(payload.role),
      token: `mock-jwt-${payload.role}-${Date.now()}`,
      verified2FA: !requires2FA,
      loggedInAt: new Date().toISOString(),
    };

    if (!requires2FA) {
      saveSession(session);
    }

    return { requires2FA, accountStatus: "active", session };
  },

  async verifyTwoFactor(params: {
    role: UserRole;
    email: string;
    code: string;
  }): Promise<AuthSession> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post("/auth/2fa/verify", {
        ...params,
        role: toBackendRole(params.role),
      });
      const normalized = normalizeSessionPayload(data.session);
      saveSession(normalized);
      return normalized;
    }

    await delay(400);
    const session: AuthSession = {
      role: params.role,
      email: params.email.trim(),
      fullName: resolveDefaultDisplayName(params.role),
      token: `mock-2fa-jwt-${params.role}-${Date.now()}`,
      verified2FA: true,
      loggedInAt: new Date().toISOString(),
    };
    saveSession(session);
    return session;
  },

  async register(payload: RegisterPayload): Promise<{
    status: "created" | "pending_approval";
    session?: AuthSession;
  }> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post("/auth/register", {
        ...payload,
        role: toBackendRole(payload.role),
      });
      if (data?.session) {
        data.session = normalizeSessionPayload(data.session);
        saveSession(data.session);
      }
      return data;
    }

    await delay(450);

    if (payload.role === "doctor") {
      return { status: "pending_approval" };
    }

    const session: AuthSession = {
      role: "patient",
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      token: `mock-patient-jwt-${Date.now()}`,
      verified2FA: true,
      loggedInAt: new Date().toISOString(),
    };
    saveSession(session);
    return { status: "created", session };
  },

  async requestPasswordReset(email: string): Promise<{ sent: boolean }> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post("/auth/forgot-password", { email });
      return data;
    }

    await delay(350);
    return { sent: true };
  },

  logout(): void {
    clearSession();
  },
};

export interface BackendHealthStatus {
  status: string;
  service: string;
  timestampUtc: string;
}

export async function checkBackendHealth(): Promise<BackendHealthStatus> {
  const { data } = await apiClient.get<BackendHealthStatus>("/Health");
  return data;
}
