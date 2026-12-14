"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { useAuthStore } from "@/stores";
import { QueryProvider } from "./query-provider";
import { ThemeProvider } from "./theme-provider";

function AuthSessionHydrator() {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const accessToken = useAuthStore((state) => state.accessToken);
  const hydrateSession = useAuthStore((state) => state.hydrateSession);

  useEffect(() => {
    if (isHydrated && refreshToken && !accessToken) {
      void hydrateSession();
    }
  }, [isHydrated, refreshToken, accessToken, hydrateSession]);

  return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange={false}
    >
      <MotionConfig reducedMotion="user">
        <QueryProvider>
          <AuthSessionHydrator />
          {children}
          <Toaster />
        </QueryProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
