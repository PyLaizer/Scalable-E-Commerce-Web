"use client";

import { motion } from "framer-motion";
import { Menu, Search, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { logoutUser } from "@/features/auth/auth.api";
import { useAuthStore, useUiStore } from "@/stores";
import { SearchOverlay } from "./search-overlay";
import { ThemeToggle } from "./theme-toggle";

const NAV_LINKS = [
  { label: "SHOP ALL", href: "/products" },
  { label: "OBJECTS", href: "/products?category=objects" },
  { label: "APPAREL", href: "/products?category=apparel" },
  { label: "LIGHTING", href: "/products?category=lighting" },
  { label: "ARCHIVE", href: "/products?category=archive" },
];

export interface NavbarProps {
  cartItemCount?: number;
}

export function Navbar({ cartItemCount = 0 }: NavbarProps) {
  const user = useAuthStore((state) => state.user);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const clearSession = useAuthStore((state) => state.clearSession);

  const handleSignOut = () => {
    const token = refreshToken;
    clearSession();
    void logoutUser(token);
  };

  const isCartOpen = useUiStore((state) => state.isCartOpen);
  const openCart = useUiStore((state) => state.openCart);
  const closeCart = useUiStore((state) => state.closeCart);

  const isMobileMenuOpen = useUiStore((state) => state.isMobileMenuOpen);
  const openMobileMenu = useUiStore((state) => state.openMobileMenu);
  const closeMobileMenu = useUiStore((state) => state.closeMobileMenu);

  const openSearch = useUiStore((state) => state.openSearch);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  return (
    <>
      {/* 1. Top Announcement Bar (32px) */}
      <div className="border-foreground bg-foreground text-background dark:border-border dark:bg-card dark:text-foreground flex h-8 w-full items-center justify-center border-b px-4">
        <p className="truncate text-center font-mono text-[10px] tracking-[0.12em] uppercase sm:text-[11px]">
          Complimentary express shipping on orders over $250 — Objects built to
          endure
        </p>
      </div>

      {/* 2. Sticky Architectural Navbar (72px) */}
      <header className="border-border bg-background/95 sticky top-0 z-30 h-[72px] w-full border-b backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-6 sm:px-8">
          {/* Left: Mobile Menu Trigger + KŌRA Wordmark */}
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Open navigation menu"
              onClick={openMobileMenu}
              className="lg:hidden"
            >
              <Menu className="h-[18px] w-[18px] stroke-[1.5]" />
            </Button>

            <Link
              href="/"
              className="focus-visible:ring-ring shrink-0 rounded-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              <span className="font-display text-foreground text-[28px] leading-none tracking-[0.18em]">
                KŌRA
              </span>
            </Link>
          </div>

          {/* Center: Desktop Uppercase Tracked Links with Gliding Underline */}
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredLink(null)}
            className="hidden items-center gap-8 lg:flex"
          >
            {NAV_LINKS.map((link, index) => (
              <Link
                key={link.label}
                href={link.href}
                onMouseEnter={() => setHoveredLink(link.label)}
                className={`relative py-2 font-mono text-[12px] font-medium tracking-[0.08em] uppercase transition-colors duration-150 ${
                  index === 0
                    ? "text-foreground hover:text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{link.label}</span>
                {hoveredLink === link.label ? (
                  <motion.span
                    layoutId="kora-nav-underline"
                    transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                    className="bg-primary absolute right-0 bottom-0 left-0 h-px"
                  />
                ) : null}
              </Link>
            ))}
          </nav>

          {/* Right: Utility Icons */}
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Search catalog"
              onClick={openSearch}
            >
              <Search className="h-[18px] w-[18px] stroke-[1.5]" />
            </Button>

            <ThemeToggle />

            {/* State-aware Account Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Account menu"
                >
                  <User className="h-[18px] w-[18px] stroke-[1.5]" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {user ? (
                  <>
                    <DropdownMenuLabel>
                      <p className="text-muted-foreground font-mono text-[10px] tracking-[0.08em] uppercase">
                        Signed in as
                      </p>
                      <p className="text-foreground mt-0.5 truncate text-[13px] font-normal">
                        {user.email}
                      </p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/account">Profile</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/orders">Orders</Link>
                    </DropdownMenuItem>
                    {user.role === "ADMIN" ? (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href="/admin">
                            <span>Admin Console</span>
                            <Badge variant="default">STAFF</Badge>
                          </Link>
                        </DropdownMenuItem>
                      </>
                    ) : null}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={handleSignOut}
                      className="text-destructive focus:text-destructive"
                    >
                      Sign Out
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuLabel>
                      <p className="text-muted-foreground font-mono text-[10px] tracking-[0.08em] uppercase">
                        Atelier Account
                      </p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/login">Sign In</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/register">Create Account</Link>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Shopping Bag Trigger */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Shopping bag, ${cartItemCount} items`}
              onClick={openCart}
              className="relative"
            >
              <ShoppingBag className="h-[18px] w-[18px] stroke-[1.5]" />
              {cartItemCount > 0 ? (
                <motion.span
                  key={cartItemCount}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24 }}
                  aria-hidden="true"
                  className="absolute top-1 right-1"
                >
                  <Badge variant="numeric">{cartItemCount}</Badge>
                </motion.span>
              ) : null}
            </Button>
          </div>
        </div>
      </header>

      {/* Interactive Search Overlay (⌘K) */}
      <SearchOverlay />

      {/* Mobile Navigation Sheet */}
      <Sheet
        open={isMobileMenuOpen}
        onOpenChange={(open) => (open ? openMobileMenu() : closeMobileMenu())}
      >
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle className="tracking-[0.18em]">KŌRA</SheetTitle>
            <SheetDescription>Architectural Objects Atelier</SheetDescription>
          </SheetHeader>
          <nav
            aria-label="Mobile navigation"
            className="divide-border flex flex-col divide-y px-6 py-4"
          >
            {NAV_LINKS.map((link, idx) => (
              <motion.div
                key={link.label}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: idx * 0.04,
                  duration: 0.2,
                  ease: [0.2, 0, 0, 1],
                }}
              >
                <Link
                  href={link.href}
                  onClick={closeMobileMenu}
                  className="text-foreground hover:text-primary block py-4 font-mono text-xs tracking-[0.1em] uppercase transition-colors"
                >
                  {link.label}
                </Link>
              </motion.div>
            ))}
          </nav>
        </SheetContent>
      </Sheet>

      {/* Slide-over Cart Preview Sheet (wired to Cart API in Stage 4) */}
      <Sheet
        open={isCartOpen}
        onOpenChange={(open) => (open ? openCart() : closeCart())}
      >
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>Shopping Bag</SheetTitle>
            <SheetDescription className="font-mono text-[11px] tracking-[0.08em] uppercase tabular-nums">
              {cartItemCount} {cartItemCount === 1 ? "ITEM" : "ITEMS"}
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="font-display text-foreground text-2xl">
              Your bag is currently empty.
            </p>
            <p className="text-muted-foreground mt-2 max-w-xs text-sm">
              Explore curated lighting, stoneware, and architectural objects.
            </p>
            <Button
              variant="secondary"
              className="mt-6"
              onClick={closeCart}
              asChild
            >
              <Link href="/products">Explore Collection</Link>
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
