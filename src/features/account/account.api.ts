import { apiClient } from "@/lib/api";
import type { Address, AuthUser } from "@/types/api";
import type { AddressInput, ProfileInput } from "./schemas";

export function getProfile(): Promise<AuthUser> {
  return apiClient.get<AuthUser>("/users/me");
}

export function updateProfile(payload: ProfileInput): Promise<AuthUser> {
  return apiClient.patch<AuthUser>("/users/me", payload);
}

export function getAddresses(): Promise<Address[]> {
  return apiClient.get<Address[]>("/users/me/addresses");
}

export function createAddress(payload: AddressInput): Promise<Address> {
  return apiClient.post<Address>("/users/me/addresses", payload);
}

export function updateAddress(
  id: string,
  payload: Partial<AddressInput>
): Promise<Address> {
  return apiClient.patch<Address>(`/users/me/addresses/${id}`, payload);
}

export function deleteAddress(id: string): Promise<void> {
  return apiClient.delete<void>(`/users/me/addresses/${id}`);
}
