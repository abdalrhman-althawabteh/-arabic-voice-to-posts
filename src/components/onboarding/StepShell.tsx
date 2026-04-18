"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const STEPS = [
  { href: "/onboarding/profile", label: "You" },
  { href: "/onboarding/style", label: "Voice" },
  { href: "/onboarding/platforms", label: "Platforms" },
  { href: "/onboarding/keys", label: "Keys" },
] as const;

export function StepShell({
  stepIndex,
  title,
  subtitle,
  children,
  canContinue = true,
  onContinue,
  continueLabel = "Continue",
  isFinal = false,
}: {
  stepIndex: number;
  title: string;
  subtitle: string;
  children: ReactNode;
  canContinue?: boolean;
  onContinue: () => void;
  continueLabel?: string;
  isFinal?: boolean;
}) {
  const prev = STEPS[stepIndex - 1];

  return (
    <div className="relative min-h-screen">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-dots opacity-50"
      />
      <div className="relative z-10 mx-auto max-w-2xl px-6 sm:px-8 pt-10 pb-24">
        <div className="flex items-center justify-between mb-10">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="size-4" />
            Home
          </Link>
          <span className="text-xs text-muted-soft">
            Step {stepIndex + 1} of {STEPS.length}
          </span>
        </div>

        <ol className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <li key={s.href} className="flex-1">
              <div
                className={cn(
                  "h-1.5 rounded-full transition-colors",
                  i < stepIndex
                    ? "bg-accent"
                    : i === stepIndex
                      ? "bg-accent"
                      : "bg-border",
                )}
              />
              <span
                className={cn(
                  "block mt-2 text-xs",
                  i <= stepIndex
                    ? "text-ink font-medium"
                    : "text-muted-soft",
                )}
              >
                {i < stepIndex ? (
                  <span className="inline-flex items-center gap-1">
                    <Check className="size-3" />
                    {s.label}
                  </span>
                ) : (
                  s.label
                )}
              </span>
            </li>
          ))}
        </ol>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
          {title}
        </h1>
        <p className="mt-3 text-[15px] text-muted leading-relaxed max-w-lg">
          {subtitle}
        </p>

        <div className="mt-8">{children}</div>

        <div className="mt-10 flex items-center justify-between">
          {prev ? (
            <Link href={prev.href}>
              <Button variant="ghost" size="md">
                <ArrowLeft className="size-4" />
                Back
              </Button>
            </Link>
          ) : (
            <span />
          )}
          <Button
            onClick={onContinue}
            disabled={!canContinue}
            size="lg"
            className="px-6"
          >
            {continueLabel}
            {!isFinal ? <ArrowRight className="size-4" /> : null}
          </Button>
        </div>
      </div>
    </div>
  );
}
