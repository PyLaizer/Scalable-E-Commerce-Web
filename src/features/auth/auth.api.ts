import { apiClient } from "@/lib/api";
import type { AuthSessionResponse } from "@/types/api";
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
