"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Mail,
  ShieldCheck,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { evaluatePasswordStrength } from "@/features/auth/schemas";
import {
  extractRetryAfterSeconds,
  useLogoutAll,
  useResendVerification,
} from "@/features/auth/use-auth";
import { useAuthStore } from "@/stores";
import {
  changePasswordSchema,
  profileSchema,
  type ChangePasswordInput,
  type ProfileInput,
} from "./schemas";
import { useChangePassword, useProfile, useUpdateProfile } from "./use-account";

const KORA_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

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

export function ProfilePanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const storeUser = useAuthStore((state) => state.user);
  const { data: fetchedUser, isLoading } = useProfile();
  const updateProfileMutation = useUpdateProfile();
  const changePasswordMutation = useChangePassword();
  const logoutAllMutation = useLogoutAll();
  const resendVerificationMutation = useResendVerification();

  const [welcomeDismissed, setWelcomeDismissed] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false);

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

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    control: passwordControl,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "" },
  });

  const newPasswordValue =
    useWatch({ control: passwordControl, name: "newPassword" }) ?? "";
  const passwordStrength = evaluatePasswordStrength(newPasswordValue);

  useEffect(() => {
    if (activeUser) {
      reset({
        firstName: activeUser.firstName ?? "",
        lastName: activeUser.lastName ?? "",
        phone: activeUser.phone ?? "",
      });
    }
  }, [activeUser, reset]);

  const onSubmitProfile = (values: ProfileInput) => {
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

  const onSubmitPassword = (values: ChangePasswordInput) => {
    changePasswordMutation.mutate(values, {
      onSuccess: () => {
        resetPasswordForm();
      },
    });
  };

  if (isLoading && !activeUser) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-56 w-full" />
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

        <form onSubmit={handleSubmit(onSubmitProfile)} noValidate>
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

      {/* Section 2: Update Password Card */}
      <section className="border-border bg-background flex flex-col rounded-[2px] border">
        <header className="border-border flex flex-col gap-1 border-b px-6 py-5 sm:px-8">
          <div className="flex items-center gap-2">
            <ShieldCheck
              aria-hidden="true"
              className="text-muted-foreground h-4 w-4 stroke-[1.5]"
            />
            <h2 className="font-display text-foreground text-3xl leading-tight">
              Password &amp; Security
            </h2>
          </div>
          <p className="text-muted-foreground font-mono text-[11px] tracking-[0.06em] uppercase">
            UPDATING YOUR PASSWORD REVOKES ALL ACTIVE SESSIONS
          </p>
        </header>

        <form onSubmit={handlePasswordSubmit(onSubmitPassword)} noValidate>
          <div className="flex flex-col gap-5 p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Current Password */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="security-current-password">
                  CURRENT PASSWORD
                </Label>
                <div className="relative flex items-center">
                  <Input
                    id="security-current-password"
                    type={showCurrentPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter current password"
                    aria-invalid={Boolean(passwordErrors.currentPassword)}
                    className="pr-10"
                    {...registerPassword("currentPassword")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    aria-label={
                      showCurrentPassword
                        ? "Hide current password"
                        : "Show current password"
                    }
                    className="text-muted-foreground hover:text-foreground absolute right-1.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm transition-colors"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="h-4 w-4 stroke-[1.5]" />
                    ) : (
                      <Eye className="h-4 w-4 stroke-[1.5]" />
                    )}
                  </button>
                </div>
                {passwordErrors.currentPassword ? (
                  <p
                    role="alert"
                    className="text-destructive font-mono text-[11px] tracking-[0.06em] uppercase"
                  >
                    {passwordErrors.currentPassword.message}
                  </p>
                ) : null}
              </div>

              {/* New Password */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="security-new-password">NEW PASSWORD</Label>
                <div className="relative flex items-center">
                  <Input
                    id="security-new-password"
                    type={showNewPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    aria-invalid={Boolean(passwordErrors.newPassword)}
                    className="pr-10"
                    {...registerPassword("newPassword")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={
                      showNewPassword
                        ? "Hide new password"
                        : "Show new password"
                    }
                    className="text-muted-foreground hover:text-foreground absolute right-1.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm transition-colors"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4 stroke-[1.5]" />
                    ) : (
                      <Eye className="h-4 w-4 stroke-[1.5]" />
                    )}
                  </button>
                </div>
                {passwordErrors.newPassword ? (
                  <p
                    role="alert"
                    className="text-destructive font-mono text-[11px] tracking-[0.06em] uppercase"
                  >
                    {passwordErrors.newPassword.message}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Live Password Strength Meter */}
            {newPasswordValue.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                <div className="grid grid-cols-4 gap-1" aria-hidden="true">
                  {[1, 2, 3, 4].map((segment) => {
                    const isActive = segment <= passwordStrength.score;
                    return (
                      <span
                        key={segment}
                        className="bg-border h-1 overflow-hidden"
                      >
                        <motion.span
                          initial={false}
                          animate={{ scaleX: isActive ? 1 : 0 }}
                          transition={{ duration: 0.2, ease: KORA_EASE }}
                          style={{ originX: 0 }}
                          className={`block h-full w-full ${TONE_BAR_CLASSES[passwordStrength.tone]}`}
                        />
                      </span>
                    );
                  })}
                </div>
                <span
                  className={`font-mono text-[11px] tracking-[0.06em] uppercase tabular-nums ${TONE_TEXT_CLASSES[passwordStrength.tone]}`}
                >
                  {passwordStrength.label}
                </span>
              </div>
            ) : null}
          </div>

          <footer className="border-border flex items-center justify-end gap-3 border-t px-6 py-4 sm:px-8">
            <Button
              type="submit"
              variant="secondary"
              disabled={changePasswordMutation.isPending}
            >
              {changePasswordMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin stroke-[1.5]" />
                  <span>Updating...</span>
                </>
              ) : (
                "Update Password"
              )}
            </Button>
          </footer>
        </form>
      </section>

      {/* Section 3: Session & Security Strip + Sign Out All Devices */}
      <section className="border-border bg-card flex flex-col gap-6 rounded-[2px] border px-6 py-6 sm:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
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
        </div>

        <div className="border-border flex flex-col justify-between gap-4 border-t pt-5 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-0.5">
            <span className="text-foreground text-sm font-medium">
              Active Devices &amp; Sessions
            </span>
            <p className="text-muted-foreground text-xs">
              Revoke every active refresh token across all browsers and devices.
            </p>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {confirmLogoutAll ? (
              <motion.div
                key="confirm-logout-all"
                initial={{ opacity: 0, x: 4 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 4 }}
                transition={{ duration: 0.14 }}
                className="flex items-center gap-2.5"
              >
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={logoutAllMutation.isPending}
                  onClick={() => logoutAllMutation.mutate()}
                >
                  {logoutAllMutation.isPending ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin stroke-[1.5]" />
                      <span>Revoking...</span>
                    </>
                  ) : (
                    "Confirm Sign Out All"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={logoutAllMutation.isPending}
                  onClick={() => setConfirmLogoutAll(false)}
                >
                  Cancel
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="trigger-logout-all"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmLogoutAll(true)}
                >
                  <LogOut className="h-3.5 w-3.5 stroke-[1.5]" />
                  <span>Sign Out All Devices</span>
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </motion.div>
  );
}
