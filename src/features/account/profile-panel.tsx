"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Mail, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  extractRetryAfterSeconds,
  useResendVerification,
} from "@/features/auth/use-auth";
import { useAuthStore } from "@/stores";
import { profileSchema, type ProfileInput } from "./schemas";
import { useProfile, useUpdateProfile } from "./use-account";

const KORA_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

export function ProfilePanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const storeUser = useAuthStore((state) => state.user);
  const { data: fetchedUser, isLoading } = useProfile();
  const updateProfileMutation = useUpdateProfile();
  const resendVerificationMutation = useResendVerification();
  const [welcomeDismissed, setWelcomeDismissed] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const handleResendVerification = () => {
    resendVerificationMutation.mutate(undefined, {
      onSuccess: () => setCooldownSeconds(60),
      onError: (error) => {
        const retryAfter = extractRetryAfterSeconds(error);
        if (retryAfter) {
          setCooldownSeconds(retryAfter);
        }
      },
    });
  };

  const showWelcome = searchParams.get("welcome") === "1" && !welcomeDismissed;

  const dismissWelcome = () => {
    setWelcomeDismissed(true);
    router.replace("/account");
  };

  const activeUser = fetchedUser ?? storeUser;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: activeUser?.firstName ?? "",
      lastName: activeUser?.lastName ?? "",
      phone: activeUser?.phone ?? "",
    },
  });

  useEffect(() => {
    if (activeUser) {
      reset({
        firstName: activeUser.firstName ?? "",
        lastName: activeUser.lastName ?? "",
        phone: activeUser.phone ?? "",
      });
    }
  }, [activeUser, reset]);

  const onSubmit = (values: ProfileInput) => {
    updateProfileMutation.mutate(values, {
      onSuccess: (updated) => {
        reset({
          firstName: updated.firstName ?? "",
          lastName: updated.lastName ?? "",
          phone: updated.phone ?? "",
        });
      },
    });
  };

  if (isLoading && !activeUser) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  const memberSince = activeUser?.createdAt
    ? new Date(activeUser.createdAt).getFullYear()
    : 2026;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: KORA_EASE }}
      className="flex flex-col gap-8"
    >
      {/* Account Created Confirmation Banner */}
      <AnimatePresence>
        {showWelcome ? (
          <motion.div
            key="welcome-banner"
            role="status"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: KORA_EASE }}
            className="border-success/40 bg-success/10 flex items-start justify-between gap-4 rounded-[2px] border px-6 py-4"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                aria-hidden="true"
                className="text-success mt-0.5 h-4 w-4 shrink-0 stroke-[1.75]"
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-success font-mono text-[11px] font-medium tracking-[0.08em] uppercase">
                  ACCOUNT CREATED SUCCESSFULLY
                </span>
                <p className="text-foreground text-sm">
                  Welcome to KŌRA.{" "}
                  {activeUser?.emailVerified === false
                    ? "We've sent a verification link to your email address."
                    : "Your account is active and ready for orders and saved shipping addresses."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissWelcome}
              aria-label="Dismiss welcome message"
              className="text-muted-foreground hover:bg-card hover:text-foreground inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors"
            >
              <X className="h-4 w-4 stroke-[1.5]" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Section 1: Personal Details Card */}
      <section className="border-border bg-background flex flex-col rounded-[2px] border">
        <header className="border-border flex flex-wrap items-center justify-between gap-4 border-b px-6 py-5 sm:px-8">
          <h2 className="font-display text-foreground text-3xl leading-tight">
            Personal Details
          </h2>

          <AnimatePresence>
            {isDirty ? (
              <motion.div
                key="dirty-badge"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.16, ease: KORA_EASE }}
              >
                <Badge variant="warning">UNSAVED CHANGES</Badge>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="flex flex-col gap-6 p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="profile-first-name">FIRST NAME</Label>
                <Input
                  id="profile-first-name"
                  type="text"
                  placeholder="Elena"
                  aria-invalid={Boolean(errors.firstName)}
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
                <Label htmlFor="profile-last-name">LAST NAME</Label>
                <Input
                  id="profile-last-name"
                  type="text"
                  placeholder="Vance"
                  aria-invalid={Boolean(errors.lastName)}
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

            {/* Phone Number */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="profile-phone">PHONE NUMBER (OPTIONAL)</Label>
              <Input
                id="profile-phone"
                type="tel"
                placeholder="+1-555-0100"
                aria-invalid={Boolean(errors.phone)}
                {...register("phone")}
              />
              {errors.phone ? (
                <p
                  role="alert"
                  className="text-destructive font-mono text-[11px] tracking-[0.06em] uppercase"
                >
                  {errors.phone.message}
                </p>
              ) : null}
            </div>

            {/* Read-only Email Row (Truthful Verification State) */}
            <div className="flex flex-col gap-1.5">
              <Label>EMAIL ADDRESS</Label>
              <div className="border-border bg-card flex items-center justify-between gap-4 rounded-sm border px-3 py-2.5">
                <span className="text-foreground truncate text-sm">
                  {activeUser?.email ?? "—"}
                </span>
                {activeUser?.emailVerified === true ? (
                  <Badge variant="success" className="shrink-0">
                    VERIFIED
                  </Badge>
                ) : activeUser?.emailVerified === false ? (
                  <Badge variant="warning" className="shrink-0">
                    UNVERIFIED
                  </Badge>
                ) : (
                  <Badge variant="default" className="shrink-0">
                    PRIMARY
                  </Badge>
                )}
              </div>

              {activeUser?.emailVerified === false ? (
                <div className="border-warning/35 bg-warning/10 mt-1 flex flex-col justify-between gap-3 rounded-[2px] border px-4 py-3 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-2.5">
                    <Mail
                      aria-hidden="true"
                      className="text-warning mt-0.5 h-4 w-4 shrink-0 stroke-[1.5]"
                    />
                    <p className="text-foreground text-xs leading-relaxed">
                      Verify your email address using the link we sent to your
                      inbox to secure your account.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={
                      resendVerificationMutation.isPending ||
                      cooldownSeconds > 0
                    }
                    onClick={handleResendVerification}
                    className="shrink-0"
                  >
                    {resendVerificationMutation.isPending ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin stroke-[1.5]" />
                        <span>Sending...</span>
                      </>
                    ) : cooldownSeconds > 0 ? (
                      <span className="font-mono text-[11px] tabular-nums">
                        Resend in {cooldownSeconds}s
                      </span>
                    ) : (
                      "Resend Verification Email"
                    )}
                  </Button>
                </div>
              ) : null}
            </div>
          </div>

          <footer className="border-border flex items-center justify-end gap-3 border-t px-6 py-4 sm:px-8">
            <Button
              type="button"
              variant="secondary"
              disabled={!isDirty || updateProfileMutation.isPending}
              onClick={() => reset()}
            >
              Discard
            </Button>
            <Button
              type="submit"
              disabled={!isDirty || updateProfileMutation.isPending}
            >
              {updateProfileMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin stroke-[1.5]" />
                  <span>Saving...</span>
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </footer>
        </form>
      </section>

      {/* Section 2: Session & Security Strip */}
      <section className="border-border bg-card grid grid-cols-1 gap-6 rounded-[2px] border px-6 py-6 sm:grid-cols-3 sm:px-8">
        <div className="flex flex-col gap-1.5">
          <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
            SESSION STATUS
          </span>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="bg-success absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" />
              <span className="bg-success relative inline-flex h-2 w-2 rounded-full" />
            </span>
            <span className="text-foreground font-mono text-[12px] font-medium tracking-[0.08em] uppercase">
              ACTIVE
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
            ACCOUNT ROLE
          </span>
          <span className="text-foreground font-mono text-[12px] font-medium tracking-[0.08em] uppercase">
            {activeUser?.role ?? "CUSTOMER"}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
            MEMBER SINCE
          </span>
          <span className="text-foreground font-mono text-[12px] font-medium tracking-[0.08em] uppercase tabular-nums">
            {memberSince}
          </span>
        </div>
      </section>
    </motion.div>
  );
}
