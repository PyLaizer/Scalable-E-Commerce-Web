"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { isApiError } from "@/lib/api";
import { useAuthStore } from "@/stores";
import { useVerifyEmail } from "./use-auth";

const KORA_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

export function VerifyEmailView() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const user = useAuthStore((state) => state.user);

  const { mutate, isPending, isSuccess, isError, data, error } =
    useVerifyEmail();
  const verifiedTokenRef = useRef<string | null>(null);

  useEffect(() => {
    if (!token || verifiedTokenRef.current === token) {
      return;
    }
    verifiedTokenRef.current = token;
    mutate(token);
  }, [token, mutate]);

  const errorMessage = !token
    ? "Missing verification token. Please use the full link from your verification email."
    : isApiError(error)
      ? error.message
      : "This verification link is invalid or has expired.";

  const stateKey = !token
    ? "missing"
    : isSuccess
      ? "success"
      : isError
        ? "error"
        : "verifying";

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      {/* Minimal KŌRA Top Bar */}
      <header className="border-border bg-background h-[72px] w-full shrink-0 border-b">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-6 sm:px-8">
          <Link
            href="/"
            className="focus-visible:ring-ring shrink-0 rounded-sm focus-visible:ring-2 focus-visible:outline-none"
          >
            <span className="font-display text-foreground text-[28px] leading-none tracking-[0.18em]">
              KŌRA
            </span>
          </Link>

          <div className="flex items-center gap-4 sm:gap-6">
            <Link
              href="/"
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors duration-150"
            >
              <ArrowLeft className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>RETURN TO ATELIER</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Centered Architectural Verification Card */}
      <main className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="border-border bg-background w-full max-w-md rounded-[2px] border p-8 sm:p-10">
          <AnimatePresence mode="wait">
            {stateKey === "verifying" || isPending ? (
              <motion.div
                key="verifying"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: KORA_EASE }}
                className="flex flex-col items-start gap-4"
              >
                <div className="border-border bg-card inline-flex h-10 w-10 items-center justify-center rounded-[2px] border">
                  <Loader2 className="text-primary h-5 w-5 animate-spin stroke-[1.5]" />
                </div>
                <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                  EMAIL VERIFICATION
                </span>
                <h1 className="font-display text-foreground text-4xl leading-tight">
                  Verifying your email...
                </h1>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Confirming your verification link with the atelier registry.
                </p>
              </motion.div>
            ) : stateKey === "success" ? (
              <motion.div
                key="success"
                role="status"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: KORA_EASE }}
                className="flex flex-col items-start gap-5"
              >
                <div className="border-success/40 bg-success/10 inline-flex h-10 w-10 items-center justify-center rounded-[2px] border">
                  <CheckCircle2 className="text-success h-5 w-5 stroke-[1.5]" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-success font-mono text-[11px] font-medium tracking-[0.08em] uppercase">
                    EMAIL VERIFIED
                  </span>
                  <h1 className="font-display text-foreground text-4xl leading-tight">
                    Email Verified.
                  </h1>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {data?.message ||
                      "Your email address has been verified successfully."}
                  </p>
                </div>

                <div className="border-border flex w-full flex-col gap-3 border-t pt-5">
                  <Button asChild className="group w-full">
                    <Link href={user ? "/account" : "/login"}>
                      <span>
                        {user ? "Return to Account" : "Sign In to Account"}
                      </span>
                      <ArrowRight className="h-4 w-4 stroke-[1.5] transition-transform duration-150 group-hover:translate-x-1" />
                    </Link>
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="error"
                role="alert"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: KORA_EASE }}
                className="flex flex-col items-start gap-5"
              >
                <div className="border-destructive/40 bg-destructive/10 inline-flex h-10 w-10 items-center justify-center rounded-[2px] border">
                  <AlertCircle className="text-destructive h-5 w-5 stroke-[1.5]" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-destructive font-mono text-[11px] font-medium tracking-[0.08em] uppercase">
                    VERIFICATION FAILED
                  </span>
                  <h1 className="font-display text-foreground text-4xl leading-tight">
                    Link Invalid or Expired.
                  </h1>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {errorMessage}
                  </p>
                </div>

                <div className="border-border flex w-full flex-col gap-2.5 border-t pt-5">
                  {user ? (
                    <Button asChild className="w-full">
                      <Link href="/account">Go to Account to Resend Link</Link>
                    </Button>
                  ) : (
                    <>
                      <Button asChild className="w-full">
                        <Link href="/login">Sign In to Resend Link</Link>
                      </Button>
                      <Button variant="secondary" asChild className="w-full">
                        <Link href="/register">Create a New Account</Link>
                      </Button>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
