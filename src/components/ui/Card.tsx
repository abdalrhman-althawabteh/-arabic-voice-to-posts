import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Props = HTMLAttributes<HTMLDivElement> & {
  dots?: boolean;
};

export function Card({ className, children, dots, ...rest }: Props) {
  return (
    <div
      className={cn(
        "relative bg-card border border-border rounded-card shadow-card overflow-hidden",
        className,
      )}
      {...rest}
    >
      {dots ? (
        <div
          aria-hidden
          className="bg-dots pointer-events-none absolute inset-0 opacity-60"
        />
      ) : null}
      <div className="relative">{children}</div>
    </div>
  );
}

export function CardBody({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-6 sm:p-7", className)} {...rest}>
      {children}
    </div>
  );
}
