import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(100),
  lastName: z.string().trim().min(1, "Last name is required").max(100),
  email: z.string().trim().email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone must be at most 30 characters")
    .optional()
    .or(z.literal("")),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  tone: "muted" | "destructive" | "warning" | "success";
}

export function evaluatePasswordStrength(
  password: string
): PasswordStrengthResult {
  if (!password) {
    return { score: 0, label: "ENTER A PASSWORD", tone: "muted" };
  }

  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) && password.length >= 12) score += 1;

  const normalized = Math.max(1, Math.min(4, score)) as 1 | 2 | 3 | 4;

  if (normalized >= 4) {
    return {
      score: 4,
      label: "STRONG — 12+ CHARS, SYMBOL",
      tone: "success",
    };
  }

  if (normalized >= 2) {
    return {
      score: normalized,
      label: "MODERATE — ADD A SYMBOL & 12+ CHARS",
      tone: "warning",
    };
  }

  return {
    score: 1,
    label: "WEAK — USE 8+ CHARS, MIXED CASE & NUMBER",
    tone: "destructive",
  };
}
