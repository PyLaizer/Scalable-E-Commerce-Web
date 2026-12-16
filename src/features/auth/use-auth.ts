"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { isApiError } from "@/lib/api";
import { useAuthStore } from "@/stores";
import { loginUser, logoutUser, registerUser } from "./auth.api";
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
      toast.success("Account created.", {
        description: "Welcome to KŌRA.",
      });
      router.replace(sanitizeRedirectPath(redirectTo, "/account"));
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
