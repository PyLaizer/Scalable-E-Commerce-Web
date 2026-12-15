"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useUiStore } from "@/stores";

const QUICK_SUGGESTIONS = [
  { label: "Monolith Lamp", category: "LIGHTING", href: "/products" },
  { label: "Travertine Vessels", category: "OBJECTS", href: "/products" },
  {
    label: "Collection 04 — Autumn/Winter",
    category: "ARCHIVE",
    href: "/products",
  },
  {
    label: "Brushed Aluminum Editions",
    category: "OBJECTS",
    href: "/products",
  },
];

export function SearchOverlay() {
  const isSearchOpen = useUiStore((state) => state.isSearchOpen);
  const closeSearch = useUiStore((state) => state.closeSearch);
  const toggleSearch = useUiStore((state) => state.toggleSearch);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggleSearch();
      } else if (event.key === "Escape" && isSearchOpen) {
        closeSearch();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, closeSearch, toggleSearch]);

  useEffect(() => {
    if (isSearchOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
  }, [isSearchOpen]);

  const filtered = QUICK_SUGGESTIONS.filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.label.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  return (
    <AnimatePresence>
      {isSearchOpen ? (
        <motion.div
          key="search-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={closeSearch}
          className="bg-foreground/25 fixed inset-0 z-50 backdrop-blur-[2px]"
        >
          <motion.div
            key="search-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Search catalog"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="border-border bg-background mx-auto w-full border-b"
          >
            <div className="mx-auto max-w-7xl px-6 py-6 sm:px-8">
              <div className="border-border focus-within:border-primary flex items-center gap-3 border-b pb-4">
                <Search className="text-muted-foreground h-[18px] w-[18px] shrink-0 stroke-[1.5]" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search objects, lighting, materials..."
                  className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-base focus:outline-none"
                />
                <kbd className="border-border bg-card text-muted-foreground hidden rounded-[2px] border px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] uppercase sm:inline-block">
                  ESC
                </kbd>
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="text-muted-foreground hover:bg-card hover:text-foreground inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm transition-colors"
                >
                  <X className="h-4 w-4 stroke-[1.5]" />
                </button>
              </div>

              <div className="mt-5">
                <p className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
                  Curated Index
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {filtered.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={closeSearch}
                      className="group border-border bg-background hover:bg-card flex items-center justify-between rounded-[2px] border px-4 py-3 transition-colors duration-150"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="text-foreground group-hover:text-primary text-sm font-medium">
                          {item.label}
                        </span>
                        <span className="text-muted-foreground font-mono text-[10px] tracking-[0.08em] uppercase">
                          {item.category}
                        </span>
                      </div>
                      <ArrowUpRight className="text-muted-foreground group-hover:text-primary h-4 w-4 stroke-[1.5] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  ))}
                  {filtered.length === 0 ? (
                    <p className="text-muted-foreground py-3 text-sm">
                      No matching entries for &ldquo;{query}&rdquo;. Full
                      catalog search arrives in Stage 3.
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
