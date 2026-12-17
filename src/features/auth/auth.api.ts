import { apiClient } from "@/lib/api";
import type {
  AuthSessionResponse,
  MessageResponse,
  ResendVerificationResponse,
  VerifyEmailResponse,
} from "@/types/api";
import type { LoginInput, RegisterInput } from "./schemas";

export function loginUser(payload: LoginInput): Promise<AuthSessionResponse> {
  return apiClient.post<AuthSessionResponse>(
    "/auth/login",
    {
      email: payload.email,
      password: payload.password,
    },
    {
      skipAuth: true,
      skipRefresh: true,
    }
  );
}

export function registerUser(
  payload: RegisterInput
): Promise<AuthSessionResponse> {
  const body: Record<string, string> = {
    email: payload.email,
    password: payload.password,
    firstName: payload.firstName,
    lastName: payload.lastName,
  };
  if (payload.phone && payload.phone.trim().length > 0) {
    body.phone = payload.phone.trim();
  }

  return apiClient.post<AuthSessionResponse>("/auth/register", body, {
    skipAuth: true,
    skipRefresh: true,
  });
}

export async function logoutUser(refreshToken: string | null): Promise<void> {
  if (!refreshToken) {
    return;
  }
  try {
    await apiClient.post<MessageResponse>(
      "/auth/logout",
      { refreshToken },
      { skipRefresh: true }
    );
  } catch {
    // Always allow client-side logout even if token already expired
  }
}

export function logoutAllSessions(): Promise<MessageResponse> {
  return apiClient.post<MessageResponse>("/auth/logout-all");
}

export function resendVerificationEmail(): Promise<ResendVerificationResponse> {
  return apiClient.post<ResendVerificationResponse>(
    "/auth/resend-verification"
  );
}

export function verifyEmailToken(token: string): Promise<VerifyEmailResponse> {
  return apiClient.post<VerifyEmailResponse>(
    "/auth/verify-email",
    { token },
    { skipAuth: true, skipRefresh: true }
  );
}
