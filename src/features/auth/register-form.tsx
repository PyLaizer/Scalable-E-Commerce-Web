"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  evaluatePasswordStrength,
  registerSchema,
  type RegisterInput,
} from "./schemas";
import { useRegister } from "./use-auth";

const TONE_BAR_CLASSES = {
  muted: "bg-border",
  destructive: "bg-destructive",
  warning: "bg-warning",
  success: "bg-success",
} as const;

const TONE_TEXT_CLASSES = {
  muted: "text-muted-foreground",
  destructive: "text-destructive",
  warning: "text-warning",
  success: "text-success",
} as const;

export function RegisterForm() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const [showPassword, setShowPassword] = useState(false);

  const registerMutation = useRegister(nextParam);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
  });

  const passwordValue = useWatch({ control, name: "password" }) ?? "";
  const strength = evaluatePasswordStrength(passwordValue);

  const onSubmit = (values: RegisterInput) => {
    registerMutation.mutate(values);
  };

  const loginHref = nextParam
    ? `/login?next=${encodeURIComponent(nextParam)}`
    : "/login";

  return (
    <AuthShell mode="register" nextParam={nextParam}>
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-foreground text-4xl leading-tight tracking-[-0.02em] sm:text-5xl">
          Create Account.
        </h1>
        <p className="text-muted-foreground text-sm">
          Register for direct atelier dispatch and object provenance records.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-5"
      >
        {/* First & Last Name */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="register-first-name">FIRST NAME</Label>
            <Input
              id="register-first-name"
              type="text"
              autoComplete="given-name"
              placeholder="Elena"
              aria-invalid={Boolean(errors.firstName)}
              className={
                errors.firstName
                  ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive"
                  : ""
              }
              {...register("firstName")}
            />
            {errors.firstName ? (
              <p
                role="alert"
                className="text-destructive font-mono text-[11px] tracking-[0.06em] uppercase"
              >
                {errors.firstName.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="register-last-name">LAST NAME</Label>
            <Input
              id="register-last-name"
              type="text"
              autoComplete="family-name"
              placeholder="Vance"
              aria-invalid={Boolean(errors.lastName)}
              className={
                errors.lastName
                  ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive"
                  : ""
              }
              {...register("lastName")}
            />
            {errors.lastName ? (
              <p
                role="alert"
                className="text-destructive font-mono text-[11px] tracking-[0.06em] uppercase"
              >
                {errors.lastName.message}
              </p>
            ) : null}
          </div>
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="register-email">EMAIL ADDRESS</Label>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="elena@kora-atelier.com"
            aria-invalid={Boolean(errors.email)}
            className={
              errors.email
                ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive"
                : ""
            }
            {...register("email")}
          />
          {errors.email ? (
            <p
              role="alert"
              className="text-destructive font-mono text-[11px] tracking-[0.06em] uppercase"
            >
              {errors.email.message}
            </p>
          ) : null}
        </div>

        {/* Password + Live 4-Segment Strength Meter */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="register-password">PASSWORD</Label>
          <div className="relative flex items-center">
            <Input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              aria-invalid={Boolean(errors.password)}
              className={`pr-10 ${errors.password ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive" : ""}`}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-muted-foreground hover:text-foreground absolute right-1.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm transition-colors"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 stroke-[1.5]" />
              ) : (
                <Eye className="h-4 w-4 stroke-[1.5]" />
              )}
            </button>
          </div>

          <div className="flex flex-col gap-1.5 pt-1">
            <div className="grid grid-cols-4 gap-1" aria-hidden="true">
              {[1, 2, 3, 4].map((segment) => {
                const isActive = segment <= strength.score;
                return (
                  <span key={segment} className="bg-border h-1 overflow-hidden">
                    <motion.span
                      initial={false}
                      animate={{ scaleX: isActive ? 1 : 0 }}
                      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                      style={{ originX: 0 }}
                      className={`block h-full w-full ${TONE_BAR_CLASSES[strength.tone]}`}
                    />
                  </span>
                );
              })}
            </div>
            <span
              data-testid="password-strength-label"
              className={`font-mono text-[11px] tracking-[0.06em] uppercase tabular-nums ${TONE_TEXT_CLASSES[strength.tone]}`}
            >
              {strength.label}
            </span>
          </div>

          <AnimatePresence>
            {errors.password ? (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="text-destructive font-mono text-[11px] tracking-[0.06em] uppercase"
              >
                {errors.password.message}
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>

        {/* Submit */}
        <Button
          type="submit"
          size="lg"
          disabled={registerMutation.isPending}
          className="group w-full"
        >
          {registerMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin stroke-[1.5]" />
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4 stroke-[1.5] transition-transform duration-150 group-hover:translate-x-1" />
            </>
          )}
        </Button>
      </form>

      <div className="border-border flex flex-col gap-3 border-t pt-6">
        <p className="text-muted-foreground text-xs">
          By creating an account, you agree to KŌRA&apos;s Terms of Sale and
          Privacy Policy.
        </p>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-[13px]">
            Already have an account?
          </span>
          <Link
            href={loginHref}
            className="text-foreground hover:text-primary text-[13px] font-medium underline underline-offset-4 transition-colors"
          >
            Sign in
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
