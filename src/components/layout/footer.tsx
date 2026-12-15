"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

const FOOTER_COLUMNS = [
  {
    title: "SHOP",
    links: [
      { label: "Objects", href: "/products?category=objects" },
      { label: "Apparel", href: "/products?category=apparel" },
      { label: "Lighting", href: "/products?category=lighting" },
      { label: "Archive", href: "/products?category=archive" },
    ],
  },
  {
    title: "CLIENT CARE",
    links: [
      { label: "Shipping", href: "/products" },
      { label: "Returns", href: "/products" },
      { label: "Repair Program", href: "/products" },
      { label: "Contact", href: "/products" },
    ],
  },
  {
    title: "STUDIO",
    links: [
      { label: "About Atelier", href: "/products" },
      { label: "Materials", href: "/products" },
      { label: "Showrooms", href: "/products" },
      { label: "Journal", href: "/products" },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setSubscribed(true);
    setEmail("");
    toast.success("Subscribed to KŌRA Dispatch.", {
      description:
        "You will receive seasonal releases and viewing invitations.",
    });

    window.setTimeout(() => setSubscribed(false), 3000);
  };

  return (
    <footer className="border-border bg-background w-full border-t">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:py-16">
        {/* Top Row */}
        <div className="grid grid-cols-1 gap-12 pb-12 lg:grid-cols-12">
          {/* Brand Wordmark + Philosophy */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <Link href="/" className="w-fit">
              <span className="font-display text-foreground text-4xl leading-none tracking-[0.18em]">
                KŌRA
              </span>
            </Link>
            <p className="text-muted-foreground max-w-xs text-[13px] leading-relaxed">
              An architectural object atelier dedicated to quiet utility, honest
              materials, and enduring form.
            </p>
          </div>

          {/* 3 Link Columns + Newsletter */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="flex flex-col gap-2.5">
                <h2 className="text-muted-foreground mb-1 font-mono text-[11px] tracking-[0.08em] uppercase">
                  {column.title}
                </h2>
                {column.links.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="text-foreground hover:text-primary w-fit text-[13px] transition-colors duration-150"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}

            {/* Interactive Dispatch Newsletter */}
            <div className="col-span-2 flex flex-col gap-2.5 sm:col-span-1">
              <h2 className="text-muted-foreground mb-1 font-mono text-[11px] tracking-[0.08em] uppercase">
                DISPATCH
              </h2>
              <p className="text-muted-foreground text-[13px] leading-relaxed">
                Seasonal releases and private viewings.
              </p>
              <form
                onSubmit={handleSubmit}
                className="border-border focus-within:border-primary mt-1 flex items-center border-b transition-colors duration-150"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Email address"
                  className="text-foreground placeholder:text-muted-foreground w-full bg-transparent py-2 text-[13px] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to dispatch"
                  className="text-foreground hover:text-primary inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center transition-colors duration-150"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {subscribed ? (
                      <motion.span
                        key="check"
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.7 }}
                        transition={{ duration: 0.16 }}
                        className="text-success"
                      >
                        <Check className="h-4 w-4 stroke-[1.75]" />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="arrow"
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 4 }}
                        transition={{ duration: 0.16 }}
                      >
                        <ArrowRight className="h-4 w-4 stroke-[1.5]" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-border flex flex-col items-start justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center">
          <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
            © 2026 KŌRA ATELIER
          </span>

          <div className="flex flex-wrap items-center gap-6">
            <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase tabular-nums">
              USD / NORTH AMERICA
            </span>
            <Link
              href="/privacy"
              className="text-muted-foreground hover:text-foreground font-mono text-[11px] tracking-[0.08em] uppercase transition-colors duration-150"
            >
              PRIVACY
            </Link>
            <Link
              href="/terms"
              className="text-muted-foreground hover:text-foreground font-mono text-[11px] tracking-[0.08em] uppercase transition-colors duration-150"
            >
              TERMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
