"use client";

import { motion } from "framer-motion";
import { PLATFORM_SHORT, type Platform } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PlatformTabs({
  platforms,
  active,
  onChange,
  posts,
}: {
  platforms: Platform[];
  active: Platform;
  onChange: (p: Platform) => void;
  posts: Partial<Record<Platform, string[]>>;
}) {
  return (
    <div className="inline-flex items-center gap-1 bg-card border border-border rounded-pill p-1 shadow-soft">
      {platforms.map((p) => {
        const isActive = p === active;
        const has = !!posts[p]?.length;
        return (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            className={cn(
              "relative px-4 py-2 rounded-pill text-sm font-medium transition-colors",
              isActive ? "text-white" : "text-muted hover:text-ink",
            )}
          >
            {isActive ? (
              <motion.span
                layoutId="tab-active"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                className="absolute inset-0 bg-ink rounded-pill"
              />
            ) : null}
            <span className="relative inline-flex items-center gap-1.5">
              {PLATFORM_SHORT[p]}
              {has ? (
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    isActive ? "bg-white/70" : "bg-accent",
                  )}
                />
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
