import { apiClient } from "@/lib/api";
import type { Address, AuthUser, MessageResponse } from "@/types/api";
import type {
  AddressInput,
  ChangePasswordInput,
  ProfileInput,
} from "./schemas";

function sanitizeAddressPayload(
  payload: Partial<AddressInput>
): Record<string, string | boolean> {
  const body: Record<string, string | boolean> = {};
  if (payload.label !== undefined) body.label = payload.label.trim();
  if (payload.fullName !== undefined) body.fullName = payload.fullName.trim();
  if (payload.line1 !== undefined) body.line1 = payload.line1.trim();
  if (payload.line2 !== undefined && payload.line2.trim().length > 0) {
    body.line2 = payload.line2.trim();
  }
  if (payload.city !== undefined) body.city = payload.city.trim();
  if (payload.state !== undefined) body.state = payload.state.trim();
  if (payload.postalCode !== undefined)
    body.postalCode = payload.postalCode.trim();
  if (payload.country !== undefined) body.country = payload.country.trim();
  if (typeof payload.isDefault === "boolean") {
    body.isDefault = payload.isDefault;
  }
  return body;
}

export function getProfile(): Promise<AuthUser> {
  return apiClient.get<AuthUser>("/users/me");
}

export function updateProfile(payload: ProfileInput): Promise<AuthUser> {
  const body: Record<string, string> = {
    firstName: payload.firstName.trim(),
    lastName: payload.lastName.trim(),
  };
  if (payload.phone !== undefined && payload.phone.trim().length > 0) {
    body.phone = payload.phone.trim();
  }
  return apiClient.patch<AuthUser>("/users/me", body);
}

export function changePassword(
  payload: ChangePasswordInput
): Promise<MessageResponse> {
  return apiClient.patch<MessageResponse>("/users/me/password", {
    currentPassword: payload.currentPassword,
    newPassword: payload.newPassword,
  });
}

export function getAddresses(): Promise<Address[]> {
  return apiClient.get<Address[]>("/users/me/addresses");
}

export function createAddress(payload: AddressInput): Promise<Address> {
  return apiClient.post<Address>(
    "/users/me/addresses",
    sanitizeAddressPayload(payload)
  );
}

export function updateAddress(
  id: string,
  payload: Partial<AddressInput>
): Promise<Address> {
  return apiClient.patch<Address>(
    `/users/me/addresses/${id}`,
    sanitizeAddressPayload(payload)
  );
}

export function deleteAddress(id: string): Promise<MessageResponse> {
  return apiClient.delete<MessageResponse>(`/users/me/addresses/${id}`);
}
