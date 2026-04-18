"use client";

import Link from "next/link";
import { Settings } from "lucide-react";

export function TopBar({ crumb }: { crumb?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 backdrop-blur-xl bg-bg/75 border-b border-border/60">
      <div className="mx-auto max-w-5xl px-6 sm:px-8 py-4 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="size-7 rounded-lg bg-ink text-white grid place-items-center">
            <svg
              viewBox="0 0 20 20"
              className="size-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 8v4" />
              <path d="M8 5v10" />
              <path d="M12 3v14" />
              <path d="M16 7v6" />
            </svg>
          </div>
          <span className="font-semibold tracking-tight">Sawt</span>
        </Link>
        <div className="flex items-center gap-4 text-sm text-muted">
          {crumb}
          <Link
            href="/settings"
            className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
          >
            <Settings className="size-4" />
            Settings
          </Link>
        </div>
      </div>
    </header>
  );
}
