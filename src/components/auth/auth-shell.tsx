"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type MouseEvent, type ReactNode } from "react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const KORA_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

const LOGIN_NOTES = [
  {
    index: "ATELIER MEMBERSHIP / 01",
    quote:
      "Access your saved objects, dispatch history, and private viewing invitations.",
  },
  {
    index: "ATELIER MEMBERSHIP / 02",
    quote:
      "Manage express shipping destinations and track every numbered edition in real time.",
  },
  {
    index: "ATELIER MEMBERSHIP / 03",
    quote:
      "Direct access to our Kyoto and Milan lifetime repair and care registry.",
  },
];

const REGISTER_BENEFITS = [
  "01 / SAVED SHIPPING ADDRESSES",
  "02 / REAL-TIME ORDER TRACKING",
  "03 / LIFETIME REPAIR REGISTRY",
];

export interface AuthShellProps {
  mode: "login" | "register";
  nextParam?: string | null;
  children: ReactNode;
}

export function AuthShell({ mode, nextParam, children }: AuthShellProps) {
  const [activeNote, setActiveNote] = useState(0);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const offsetX = useSpring(rawX, { stiffness: 160, damping: 24, mass: 0.4 });
  const offsetY = useSpring(rawY, { stiffness: 160, damping: 24, mass: 0.4 });

  const handlePointerMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    rawX.set(relX * -10);
    rawY.set(relY * -8);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const nextQuery = nextParam ? `?next=${encodeURIComponent(nextParam)}` : "";
  const imageSrc =
    mode === "login"
      ? "/images/auth-travertine-objects.jpg"
      : "/images/auth-stoneware-craft.jpg";
  const imageAlt =
    mode === "login"
      ? "Sculpted travertine stone plinths and matte ceramic vessels in warm directional light"
      : "Raw stoneware vessel and brushed aluminum hardware craft details";

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      {/* Minimal Top Bar (72px) */}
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

      {/* Full-Height 2-Column Architectural Split */}
      <main className="grid flex-1 grid-cols-1 lg:grid-cols-2">
        {/* Left Editorial Panel */}
        <section className="border-border bg-card relative flex min-h-[420px] flex-col justify-between border-b p-6 sm:p-8 lg:border-r lg:border-b-0 lg:p-12">
          <div
            onMouseMove={handlePointerMove}
            onMouseLeave={handlePointerLeave}
            className="border-border bg-background relative min-h-[340px] w-full flex-1 overflow-hidden rounded-[2px] border"
          >
            <motion.div
              style={{ x: offsetX, y: offsetY }}
              className="h-full w-full scale-[1.04]"
            >
              <Image
                src={imageSrc}
                alt={imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </motion.div>

            {/* Bottom 1px-Bordered Editorial Overlay Card */}
            {mode === "login" ? (
              <div className="border-border bg-background/95 absolute right-5 bottom-5 left-5 flex flex-col gap-2.5 rounded-[2px] border p-5 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                    {LOGIN_NOTES[activeNote].index}
                  </span>
                  <div
                    className="flex items-center gap-1.5"
                    role="tablist"
                    aria-label="Membership highlights"
                  >
                    {LOGIN_NOTES.map((note, idx) => (
                      <button
                        key={note.index}
                        type="button"
                        role="tab"
                        aria-selected={activeNote === idx}
                        aria-label={`Show note ${idx + 1}`}
                        onClick={() => setActiveNote(idx)}
                        className={`h-[3px] cursor-pointer transition-all duration-150 ${
                          activeNote === idx
                            ? "bg-primary w-6"
                            : "bg-border hover:bg-muted-foreground w-3"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={activeNote}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: KORA_EASE }}
                    className="text-foreground text-sm leading-relaxed text-pretty"
                  >
                    {LOGIN_NOTES[activeNote].quote}
                  </motion.p>
                </AnimatePresence>
              </div>
            ) : (
              <div className="border-border bg-background/95 absolute right-5 bottom-5 left-5 flex flex-col gap-3 rounded-[2px] border p-5 backdrop-blur-sm">
                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                    ATELIER MEMBERSHIP / 02
                  </span>
                  <h2 className="font-display text-foreground text-2xl leading-tight">
                    Built for Permanence.
                  </h2>
                </div>
                <ul className="border-border flex flex-col gap-1.5 border-t pt-3">
                  {REGISTER_BENEFITS.map((benefit) => (
                    <li
                      key={benefit}
                      className="text-foreground font-mono text-[11px] tracking-[0.08em] uppercase tabular-nums"
                    >
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Right Interactive Form Column */}
        <section className="bg-background flex items-center justify-center p-6 sm:p-10 lg:p-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: KORA_EASE }}
            className="flex w-full max-w-md flex-col gap-8"
          >
            {/* Segmented Mode Switcher with Gliding Terracotta Underline */}
            <div className="border-border flex items-center gap-8 border-b">
              <Link
                href={`/login${nextQuery}`}
                aria-current={mode === "login" ? "page" : undefined}
                className={`relative pb-3 font-mono text-[12px] font-medium tracking-[0.08em] uppercase transition-colors duration-150 ${
                  mode === "login"
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                SIGN IN
                {mode === "login" ? (
                  <motion.span
                    layoutId="kora-auth-tab"
                    transition={{ duration: 0.2, ease: KORA_EASE }}
                    className="bg-primary absolute right-0 -bottom-px left-0 h-[2px]"
                  />
                ) : null}
              </Link>

              <Link
                href={`/register${nextQuery}`}
                aria-current={mode === "register" ? "page" : undefined}
                className={`relative pb-3 font-mono text-[12px] font-medium tracking-[0.08em] uppercase transition-colors duration-150 ${
                  mode === "register"
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                CREATE ACCOUNT
                {mode === "register" ? (
                  <motion.span
                    layoutId="kora-auth-tab"
                    transition={{ duration: 0.2, ease: KORA_EASE }}
                    className="bg-primary absolute right-0 -bottom-px left-0 h-[2px]"
                  />
                ) : null}
              </Link>
            </div>

            {children}
          </motion.div>
        </section>
      </main>
    </div>
  );
}
