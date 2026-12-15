"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { ArrowUpRight, Info, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";

const KORA_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

const PRINCIPLES = [
  { index: "01", title: "CURATED OBJECTS" },
  { index: "02", title: "DIRECT ARTISAN SOURCING" },
  { index: "03", title: "CLIMATE-NEUTRAL DELIVERY" },
  { index: "04", title: "LIFETIME REPAIR GUARANTEE" },
];

export function HeroSection() {
  const [showSpecs, setShowSpecs] = useState(false);

  // Subtle pointer-driven architectural parallax on the hero photograph
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const offsetX = useSpring(rawX, { stiffness: 180, damping: 24, mass: 0.4 });
  const offsetY = useSpring(rawY, { stiffness: 180, damping: 24, mass: 0.4 });

  const handlePointerMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    rawX.set(relX * -12);
    rawY.set(relY * -10);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <>
      {/* Editorial Hero Section (2-column architectural split) */}
      <section className="border-border w-full border-b">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-2">
          {/* Left Column: Choreographed Editorial Reveal */}
          <div className="border-border flex flex-col justify-between gap-12 p-8 sm:p-12 lg:border-r lg:p-16">
            <div className="flex max-w-lg flex-col gap-6">
              <motion.span
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: KORA_EASE }}
                className="text-muted-foreground font-mono text-[12px] font-medium tracking-[0.08em] uppercase"
              >
                COLLECTION 04 / AUTUMN—WINTER
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08, ease: KORA_EASE }}
                className="font-display text-foreground text-5xl leading-[1.05] tracking-[-0.02em] text-balance sm:text-6xl lg:text-[64px]"
              >
                Form Reduced to Essence.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.16, ease: KORA_EASE }}
                className="text-muted-foreground max-w-prose text-base leading-relaxed text-pretty"
              >
                Architectural objects shaped from raw travertine, brushed
                aluminum, and unglazed stoneware—crafted for quiet permanence.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.24, ease: KORA_EASE }}
              className="flex flex-wrap items-center gap-4"
            >
              <Button asChild>
                <Link href="/products">
                  <span>Explore Collection</span>
                  <ArrowUpRight className="h-4 w-4 stroke-[1.5]" />
                </Link>
              </Button>
              <Button variant="secondary" asChild>
                <Link href="/products?view=lookbook">View Lookbook</Link>
              </Button>
            </motion.div>
          </div>

          {/* Right Column: Interactive Sculptural Studio Frame */}
          <div className="bg-card flex flex-col justify-between gap-4 p-8 sm:p-10 lg:p-12">
            <motion.figure
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.12, ease: KORA_EASE }}
              onMouseMove={handlePointerMove}
              onMouseLeave={handlePointerLeave}
              className="border-border bg-background relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border"
            >
              <motion.div
                style={{ x: offsetX, y: offsetY }}
                className="h-full w-full scale-[1.04]"
              >
                <Image
                  src="/images/hero-monolith-lamp.jpg"
                  alt="Minimalist matte ceramic vessel and brushed aluminum table lamp on a warm travertine plinth"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </motion.div>

              {/* Interactive Spec Caption */}
              <div className="absolute right-4 bottom-4 left-4 flex flex-col items-start gap-2">
                <AnimatePresence>
                  {showSpecs ? (
                    <motion.div
                      key="spec-sheet"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.2, ease: KORA_EASE }}
                      className="border-border bg-background/95 w-full max-w-xs rounded-[2px] border p-4 backdrop-blur-sm"
                    >
                      <div className="border-border flex items-center justify-between border-b pb-2">
                        <span className="text-muted-foreground font-mono text-[10px] tracking-[0.08em] uppercase">
                          OBJECT SPECIFICATION
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowSpecs(false)}
                          aria-label="Close object specification"
                          className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                        >
                          <X className="h-3.5 w-3.5 stroke-[1.5]" />
                        </button>
                      </div>
                      <dl className="mt-2.5 grid grid-cols-2 gap-y-1.5 font-mono text-[11px] tabular-nums">
                        <dt className="text-muted-foreground">MATERIAL</dt>
                        <dd className="text-foreground text-right">
                          ALUMINUM / STONE
                        </dd>
                        <dt className="text-muted-foreground">DIMENSIONS</dt>
                        <dd className="text-foreground text-right">
                          340 × 180 MM
                        </dd>
                        <dt className="text-muted-foreground">EDITION</dt>
                        <dd className="text-foreground text-right">
                          SERIES 04 / 150
                        </dd>
                      </dl>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => setShowSpecs((prev) => !prev)}
                  aria-expanded={showSpecs}
                  className="group border-border bg-background/95 hover:border-primary inline-flex cursor-pointer items-center gap-2 rounded-[2px] border px-2.5 py-1.5 backdrop-blur-sm transition-colors duration-150"
                >
                  <span className="text-foreground font-mono text-[11px] tracking-[0.08em] uppercase tabular-nums">
                    FIG. 01 — MONOLITH LAMP — $420
                  </span>
                  <Info className="text-muted-foreground group-hover:text-primary h-3.5 w-3.5 stroke-[1.5] transition-colors" />
                </button>
              </div>
            </motion.figure>
          </div>
        </div>
      </section>

      {/* Architectural Value Strip (4-column hairline grid) */}
      <section
        aria-label="Atelier principles"
        className="border-border w-full border-b"
      >
        <div className="divide-border mx-auto grid max-w-7xl grid-cols-1 divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {PRINCIPLES.map((item, idx) => (
            <motion.div
              key={item.index}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.3,
                delay: idx * 0.05,
                ease: KORA_EASE,
              }}
              className="group hover:bg-card flex items-center gap-2 px-6 py-6 transition-colors duration-150 sm:px-8"
            >
              <span className="text-muted-foreground group-hover:text-primary font-mono text-[12px] font-medium tracking-[0.08em] tabular-nums transition-colors duration-150">
                {item.index} /
              </span>
              <span className="text-foreground font-mono text-[12px] font-medium tracking-[0.08em] uppercase">
                {item.title}
              </span>
            </motion.div>
          ))}
        </div>
      </section>
    </>
  );
}
