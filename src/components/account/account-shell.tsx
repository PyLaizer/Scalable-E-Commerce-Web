"use client";

import { motion } from "framer-motion";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { RequireAuth } from "@/components/auth/route-guards";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { Badge } from "@/components/ui/badge";
import { useAddresses } from "@/features/account/use-account";
import { useLogout } from "@/features/auth/use-auth";
import { useAuthStore } from "@/stores";

const KORA_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

export function AccountShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const { data: addresses } = useAddresses();
  const logoutMutation = useLogout();

  const isAddresses = pathname?.startsWith("/account/addresses");
  const eyebrow = isAddresses
    ? "ACCOUNT / SAVED ADDRESSES"
    : "ACCOUNT / MEMBER PROFILE";

  const navItems = [
    {
      label: "01 / PROFILE",
      href: "/account",
      active: pathname === "/account",
    },
    {
      label: "02 / ADDRESSES",
      href: "/account/addresses",
      active: Boolean(isAddresses),
      count: addresses?.length,
    },
    { label: "03 / ORDERS", href: "/orders", active: false },
  ];

  return (
    <StorefrontShell>
      <RequireAuth>
        {/* Account Page Header Band */}
        <section className="border-border bg-background w-full border-b">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-8 sm:flex-row sm:items-end sm:px-8">
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                {eyebrow}
              </span>
              <h1 className="font-display text-foreground text-4xl leading-tight tracking-[-0.02em] sm:text-5xl">
                Atelier Account
              </h1>
            </div>

            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-muted-foreground text-[13px]">
                  {user.email}
                </span>
                <Badge variant="default">
                  {user.role === "ADMIN" ? "STAFF" : "CUSTOMER"}
                </Badge>
              </div>
            ) : null}
          </div>
        </section>

        {/* 12-Column Architectural Split Body */}
        <div className="border-border w-full flex-1 border-b">
          <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
            {/* Left Sidebar (3 columns) */}
            <aside className="border-border flex flex-col justify-between border-b py-6 lg:col-span-3 lg:border-r lg:border-b-0 lg:py-8">
              <nav aria-label="Account sections" className="flex flex-col">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={item.active ? "page" : undefined}
                    className={`relative flex items-center justify-between px-6 py-3.5 transition-colors duration-150 sm:px-8 ${
                      item.active
                        ? "bg-card text-foreground"
                        : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
                    }`}
                  >
                    {item.active ? (
                      <motion.span
                        layoutId="kora-account-nav-bar"
                        transition={{ duration: 0.2, ease: KORA_EASE }}
                        className="bg-primary absolute top-0 bottom-0 left-0 w-[2px]"
                      />
                    ) : null}
                    <span className="font-mono text-[12px] font-medium tracking-[0.08em] uppercase tabular-nums">
                      {item.label}
                    </span>
                    {typeof item.count === "number" ? (
                      <Badge variant="outline">{item.count}</Badge>
                    ) : null}
                  </Link>
                ))}
              </nav>

              <div className="border-border mt-6 border-t px-6 pt-5 sm:px-8">
                <button
                  type="button"
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                  className="text-muted-foreground hover:text-primary inline-flex cursor-pointer items-center gap-2 py-1 text-[13px] transition-colors duration-150 disabled:opacity-40"
                >
                  <LogOut className="h-4 w-4 stroke-[1.5]" />
                  <span>
                    {logoutMutation.isPending ? "Signing Out..." : "Sign Out"}
                  </span>
                </button>
              </div>
            </aside>

            {/* Right Main Content (9 columns) */}
            <div className="flex flex-col gap-8 p-6 sm:p-8 lg:col-span-9 lg:p-12">
              {children}
            </div>
          </div>
        </div>
      </RequireAuth>
    </StorefrontShell>
  );
}
