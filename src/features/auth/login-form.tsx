"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginInput } from "./schemas";
import { useLogin } from "./use-auth";

export function LoginForm() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useLogin(nextParam);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginInput) => {
    loginMutation.mutate(values);
  };

  const registerHref = nextParam
    ? `/register?next=${encodeURIComponent(nextParam)}`
    : "/register";

  return (
    <AuthShell mode="login" nextParam={nextParam}>
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-foreground text-4xl leading-tight tracking-[-0.02em] sm:text-5xl">
          Welcome Back.
        </h1>
        <p className="text-muted-foreground text-sm">
          Enter your credentials to access your KŌRA account.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-5"
      >
        {/* Email Address */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="signin-email">EMAIL ADDRESS</Label>
          <div className="relative flex items-center">
            <Mail
              aria-hidden="true"
              className="text-muted-foreground pointer-events-none absolute left-3 h-4 w-4 stroke-[1.5]"
            />
            <Input
              id="signin-email"
              type="email"
              autoComplete="email"
              placeholder="elena@kora-atelier.com"
              aria-invalid={Boolean(errors.email)}
              className={`pl-10 ${errors.email ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive" : ""}`}
              {...register("email")}
            />
          </div>
          <AnimatePresence>
            {errors.email ? (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="text-destructive font-mono text-[11px] tracking-[0.06em] uppercase"
              >
                {errors.email.message}
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="signin-password">PASSWORD</Label>
          <div className="relative flex items-center">
            <Input
              id="signin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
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
          disabled={loginMutation.isPending}
          className="group w-full"
        >
          {loginMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin stroke-[1.5]" />
              <span>Signing In...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4 stroke-[1.5] transition-transform duration-150 group-hover:translate-x-1" />
            </>
          )}
        </Button>
      </form>

      <div className="border-border flex items-center justify-between border-t pt-6">
        <span className="text-muted-foreground text-[13px]">New to KŌRA?</span>
        <Link
          href={registerHref}
          className="text-foreground hover:text-primary text-[13px] font-medium underline underline-offset-4 transition-colors"
        >
          Create an account
        </Link>
      </div>
    </AuthShell>
  );
}
