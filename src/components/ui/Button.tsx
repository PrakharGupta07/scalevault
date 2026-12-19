import { type ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  primary: "bg-gilded shadow-[0_10px_30px_-12px_rgba(212,175,106,0.55)]",
  secondary:
    "bg-transparent text-foreground border border-[color:var(--hairline-strong)] hover:border-accent hover:text-accent",
  ghost: "bg-transparent text-foreground hover:text-accent border border-transparent",
  danger: "bg-danger text-accent-foreground hover:bg-danger/90",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-4 py-2 text-[10px]",
  md: "px-5 py-3 text-[11px]",
  lg: "px-7 py-3.5 text-xs",
};

export function buttonClasses(
  variant: Variant = "primary",
  size: Size = "md",
  className = ""
) {
  return `inline-flex min-h-11 items-center justify-center gap-2 font-mono font-semibold uppercase tracking-[0.22em] transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;
}

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }
>(function Button(
  { variant = "primary", size = "md", className = "", ...props },
  ref
) {
  return (
    <button
      ref={ref}
      className={buttonClasses(variant, size, className)}
      {...props}
    />
  );
});
