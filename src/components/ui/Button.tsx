"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

const variantCls: Record<Variant, string> = {
  primary:
    "bg-accent text-white hover:bg-accent-hover shadow-soft active:translate-y-px",
  secondary:
    "bg-card text-ink border border-border hover:bg-accent-soft hover:border-accent/30",
  ghost: "bg-transparent text-ink hover:bg-black/5",
  danger:
    "bg-card text-danger border border-danger/30 hover:bg-danger/5",
};

const sizeCls: Record<Size, string> = {
  sm: "h-9 px-3 text-sm rounded-btn",
  md: "h-11 px-4 text-[15px] rounded-btn",
  lg: "h-12 px-6 text-base rounded-btn",
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { className, variant = "primary", size = "md", loading, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors select-none",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        variantCls[variant],
        sizeCls[size],
        className,
      )}
      {...rest}
    >
      {loading ? (
        <span className="inline-block h-4 w-4 border-2 border-current border-b-transparent rounded-full animate-spin" />
      ) : null}
      {children}
    </button>
  );
});
