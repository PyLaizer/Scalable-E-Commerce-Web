import { z } from "zod";

export const profileSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(60),
  lastName: z.string().trim().min(1, "Last name is required").max(60),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export const ADDRESS_LABEL_PRESETS = [
  "HOME",
  "STUDIO",
  "OFFICE",
  "OTHER",
] as const;

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(32),
  recipientName: z
    .string()
    .trim()
    .min(1, "Recipient name is required")
    .max(100),
  streetLine1: z.string().trim().min(1, "Street address is required").max(160),
  streetLine2: z.string().trim().max(160).optional().or(z.literal("")),
  city: z.string().trim().min(1, "City is required").max(80),
  state: z.string().trim().min(1, "State / Province is required").max(80),
  postalCode: z.string().trim().min(1, "Postal code is required").max(30),
  country: z.string().trim().min(1, "Country is required").max(80),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  isDefault: z.boolean(),
});

export type AddressInput = z.infer<typeof addressSchema>;
