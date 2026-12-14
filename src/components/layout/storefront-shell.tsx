import type { ReactNode } from "react";
import { Footer } from "./footer";
import { Navbar } from "./navbar";

export interface StorefrontShellProps {
  children: ReactNode;
  cartItemCount?: number;
}

export function StorefrontShell({
  children,
  cartItemCount = 0,
}: StorefrontShellProps) {
  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <Navbar cartItemCount={cartItemCount} />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
    </div>
  );
}
