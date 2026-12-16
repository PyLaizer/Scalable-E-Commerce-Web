import { apiClient } from "@/lib/api";
import type {
  AuthSessionResponse,
  ResendVerificationResponse,
  VerifyEmailResponse,
} from "@/types/api";
import type { LoginInput, RegisterInput } from "./schemas";

export function loginUser(payload: LoginInput): Promise<AuthSessionResponse> {
  return apiClient.post<AuthSessionResponse>("/auth/login", payload, {
    skipAuth: true,
    skipRefresh: true,
  });
}

export function registerUser(
  payload: RegisterInput
): Promise<AuthSessionResponse> {
  return apiClient.post<AuthSessionResponse>("/auth/register", payload, {
    skipAuth: true,
    skipRefresh: true,
  });
}

export async function logoutUser(refreshToken: string | null): Promise<void> {
  try {
    await apiClient.post<void>(
      "/auth/logout",
      refreshToken ? { refreshToken } : {},
      { skipRefresh: true }
    );
  } catch {
    // Always allow client-side logout even if token already expired
  }
}

export function resendVerificationEmail(): Promise<ResendVerificationResponse> {
  return apiClient.post<ResendVerificationResponse>(
    "/auth/resend-verification",
    {}
  );
}

export function verifyEmailToken(token: string): Promise<VerifyEmailResponse> {
  return apiClient.post<VerifyEmailResponse>(
    "/auth/verify-email",
    { token },
    { skipAuth: true, skipRefresh: true }
  );
}
