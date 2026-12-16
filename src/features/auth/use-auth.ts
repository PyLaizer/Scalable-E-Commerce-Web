"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { isApiError } from "@/lib/api";
import { accountKeys } from "@/features/account/use-account";
import { useAuthStore } from "@/stores";
import {
  loginUser,
  logoutAllSessions,
  logoutUser,
  registerUser,
  resendVerificationEmail,
  verifyEmailToken,
} from "./auth.api";
import type { LoginInput, RegisterInput } from "./schemas";

export function sanitizeRedirectPath(
  nextParam: string | null | undefined,
  fallback = "/account"
): string {
  if (!nextParam || !nextParam.startsWith("/") || nextParam.startsWith("//")) {
    return fallback;
  }
  return nextParam;
}

export function useLogin(redirectTo?: string | null) {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: (payload: LoginInput) => loginUser(payload),
    onSuccess: (session) => {
      setSession(session);
      toast.success("Welcome back to KŌRA.");
      router.replace(sanitizeRedirectPath(redirectTo, "/account"));
    },
    onError: (error) => {
      const message = isApiError(error)
        ? error.message
        : "Unable to sign in. Please check your credentials.";
      toast.error(message);
    },
  });
}

export function useRegister(redirectTo?: string | null) {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: (payload: RegisterInput) => registerUser(payload),
    onSuccess: (session) => {
      setSession(session);
      toast.success("Account created successfully.", {
        description: "Welcome to KŌRA. You are now signed in.",
        duration: 5000,
      });
      const destination = sanitizeRedirectPath(redirectTo, "/account");
      const target =
        destination === "/account" ? "/account?welcome=1" : destination;
      router.replace(target);
    },
    onError: (error) => {
      const message = isApiError(error)
        ? error.message
        : "Unable to create account. Please try again.";
      toast.error(message);
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const clearSession = useAuthStore((state) => state.clearSession);

  return useMutation({
    mutationFn: () => logoutUser(refreshToken),
    onSettled: () => {
      clearSession();
      queryClient.clear();
      toast.success("Signed out.");
      router.push("/login");
    },
  });
}

export function useLogoutAll() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((state) => state.clearSession);

  return useMutation({
    mutationFn: () => logoutAllSessions(),
    onSuccess: (data) => {
      clearSession();
      queryClient.clear();
      toast.success(data.message || "All sessions revoked successfully.");
      router.push("/login");
    },
    onError: (error) => {
      const message = isApiError(error)
        ? error.message
        : "Unable to revoke all sessions.";
      toast.error(message);
    },
  });
}

export function extractRetryAfterSeconds(error: unknown): number | null {
  if (!isApiError(error) || error.status !== 429) {
    return null;
  }
  if (error.details && typeof error.details === "object") {
    const record = error.details as Record<string, unknown>;
    if (
      typeof record.retryAfterSeconds === "number" &&
      record.retryAfterSeconds > 0
    ) {
      return Math.ceil(record.retryAfterSeconds);
    }
  }
  return 60;
}

export function useResendVerification() {
  return useMutation({
    mutationFn: () => resendVerificationEmail(),
    onSuccess: (data) => {
      toast.success(data.message || "Verification email sent.", {
        description: "Please check your inbox for the verification link.",
      });
    },
    onError: (error) => {
      const message = isApiError(error)
        ? error.message
        : "Unable to send verification email.";
      toast.error(message);
    },
  });
}

export function useVerifyEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (token: string) => verifyEmailToken(token),
    onSuccess: (data) => {
      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        useAuthStore.getState().setUser({
          ...currentUser,
          emailVerified: true,
          emailVerifiedAt: data.emailVerifiedAt,
        });
      }
      void queryClient.invalidateQueries({ queryKey: accountKeys.profile() });
    },
  });
}
