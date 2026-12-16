"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { sanitizeRedirectPath } from "@/features/auth/use-auth";
import { useAuthStore } from "@/stores";

function AuthGuardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Verifying session"
      className="mx-auto flex min-h-[60vh] w-full max-w-7xl flex-col gap-6 px-6 py-16 sm:px-8"
    >
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-10 w-72" />
      <div className="grid grid-cols-1 gap-6 pt-4 lg:grid-cols-12">
        <Skeleton className="h-56 lg:col-span-3" />
        <Skeleton className="h-72 lg:col-span-9" />
      </div>
    </div>
  );
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isRefreshing = useAuthStore((state) => state.isRefreshing);
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);

  const hasSession = Boolean(user && (accessToken || refreshToken));
  const isChecking = !isHydrated || isRefreshing;

  useEffect(() => {
    if (!isChecking && !hasSession) {
      const next = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${next}`);
    }
  }, [isChecking, hasSession, pathname, router]);

  if (isChecking || !hasSession) {
    return <AuthGuardSkeleton />;
  }

  return <>{children}</>;
}

export function RequireGuest({ children }: { children: ReactNode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isRefreshing = useAuthStore((state) => state.isRefreshing);
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);

  const hasSession = Boolean(user && (accessToken || refreshToken));
  const isChecking = !isHydrated || isRefreshing;

  useEffect(() => {
    if (!isChecking && hasSession) {
      const target = sanitizeRedirectPath(searchParams.get("next"), "/account");
      router.replace(target);
    }
  }, [isChecking, hasSession, router, searchParams]);

  if (isChecking || hasSession) {
    return <AuthGuardSkeleton />;
  }

  return <>{children}</>;
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isRefreshing = useAuthStore((state) => state.isRefreshing);
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);

  const hasSession = Boolean(user && (accessToken || refreshToken));
  const isAdmin = hasSession && user?.role === "ADMIN";
  const isChecking = !isHydrated || isRefreshing;

  useEffect(() => {
    if (isChecking) return;
    if (!hasSession) {
      const next = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${next}`);
    } else if (!isAdmin) {
      router.replace("/");
    }
  }, [isChecking, hasSession, isAdmin, pathname, router]);

  if (isChecking || !isAdmin) {
    return <AuthGuardSkeleton />;
  }

  return <>{children}</>;
}
