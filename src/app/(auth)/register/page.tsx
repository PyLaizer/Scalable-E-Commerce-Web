import type { Metadata } from "next";
import { Suspense } from "react";
import { RequireGuest } from "@/components/auth/route-guards";
import { RegisterForm } from "@/features/auth/register-form";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your KŌRA account.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RequireGuest>
        <RegisterForm />
      </RequireGuest>
    </Suspense>
  );
}
