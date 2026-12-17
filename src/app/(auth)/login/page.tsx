import type { Metadata } from "next";
import { Suspense } from "react";
import { RequireGuest } from "@/components/auth/route-guards";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your KŌRA account.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <RequireGuest>
        <LoginForm />
      </RequireGuest>
    </Suspense>
  );
}
