import { z } from "zod";

export const profileSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(100),
  lastName: z.string().trim().min(1, "Last name is required").max(100),
  phone: z
    .string()
    .trim()
    .max(30, "Phone must be at most 30 characters")
    .optional()
    .or(z.literal("")),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(128, "New password must be at most 128 characters"),
});

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const ADDRESS_LABEL_PRESETS = [
  "Home",
  "Studio",
  "Work",
  "Other",
] as const;

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(50),
  fullName: z.string().trim().min(1, "Full name is required").max(150),
  line1: z.string().trim().min(1, "Street address is required").max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(1, "City is required").max(100),
  state: z.string().trim().min(1, "State / Province is required").max(100),
  postalCode: z.string().trim().min(1, "Postal code is required").max(20),
  country: z.string().trim().min(1, "Country is required").max(100),
  isDefault: z.boolean(),
});

export type AddressInput = z.infer<typeof addressSchema>;
