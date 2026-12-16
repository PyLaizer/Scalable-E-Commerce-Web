"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { isApiError } from "@/lib/api";
import { useAuthStore } from "@/stores";
import {
  changePassword,
  createAddress,
  deleteAddress,
  getAddresses,
  getProfile,
  updateAddress,
  updateProfile,
} from "./account.api";
import type {
  AddressInput,
  ChangePasswordInput,
  ProfileInput,
} from "./schemas";

export const accountKeys = {
  all: ["account"] as const,
  profile: () => [...accountKeys.all, "profile"] as const,
  addresses: () => [...accountKeys.all, "addresses"] as const,
};

export function useProfile() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const setUser = useAuthStore((state) => state.setUser);

  return useQuery({
    queryKey: accountKeys.profile(),
    queryFn: async () => {
      const profile = await getProfile();
      setUser(profile);
      return profile;
    },
    enabled: Boolean(accessToken),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (payload: ProfileInput) => updateProfile(payload),
    onSuccess: (updated) => {
      setUser(updated);
      queryClient.setQueryData(accountKeys.profile(), updated);
      toast.success("Profile updated.");
    },
    onError: (error) => {
      const message = isApiError(error)
        ? error.message
        : "Failed to update profile.";
      toast.error(message);
    },
  });
}

export function useChangePassword() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((state) => state.clearSession);

  return useMutation({
    mutationFn: (payload: ChangePasswordInput) => changePassword(payload),
    onSuccess: (data) => {
      clearSession();
      queryClient.clear();
      toast.success(data.message || "Password updated successfully.", {
        description: "All active sessions were revoked. Please sign in again.",
      });
      router.push("/login");
    },
    onError: (error) => {
      const message = isApiError(error)
        ? error.message
        : "Failed to update password.";
      toast.error(message);
    },
  });
}

export function useAddresses() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: accountKeys.addresses(),
    queryFn: getAddresses,
    enabled: Boolean(accessToken),
  });
}

export function useCreateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddressInput) => createAddress(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: accountKeys.addresses() });
      toast.success("Shipping address saved.");
    },
    onError: (error) => {
      const message = isApiError(error)
        ? error.message
        : "Failed to save address.";
      toast.error(message);
    },
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<AddressInput>;
    }) => updateAddress(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: accountKeys.addresses() });
      toast.success("Address updated.");
    },
    onError: (error) => {
      const message = isApiError(error)
        ? error.message
        : "Failed to update address.";
      toast.error(message);
    },
  });
}

export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteAddress(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: accountKeys.addresses() });
      toast.success("Address removed.");
    },
    onError: (error) => {
      const message = isApiError(error)
        ? error.message
        : "Failed to remove address.";
      toast.error(message);
    },
  });
}
