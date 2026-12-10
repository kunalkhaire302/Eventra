import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { Link, type LinkProps } from "react-router-dom";

export type ButtonVariant = "primary" | "midnight" | "lime" | "secondary" | "outline" | "danger" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-50 border border-transparent shadow-[var(--shadow-xs)]",
  midnight:
    "bg-[var(--color-midnight-pine)] text-white hover:bg-[#173D35] disabled:opacity-50 border border-transparent shadow-[var(--shadow-xs)]",
  lime:
    "bg-[var(--color-accent-lime)] text-[var(--color-midnight-pine)] hover:bg-[#CBE857] font-semibold disabled:opacity-50 border border-transparent shadow-[var(--shadow-xs)]",
  secondary:
    "bg-[var(--color-surface-subtle)] text-[var(--color-fg)] hover:bg-[var(--color-sage-soft)] disabled:opacity-50 border border-[var(--color-border)]",
  outline:
    "bg-[var(--color-surface)] text-[var(--color-fg)] hover:bg-[var(--color-bg)] disabled:opacity-50 border border-[var(--color-border)]",
  danger:
    "bg-[var(--color-danger)] text-white hover:bg-[#991B1B] disabled:opacity-50 border border-transparent shadow-[var(--shadow-xs)]",
  ghost:
    "bg-transparent text-[var(--color-fg)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-50 border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 py-1.5 text-sm rounded-lg",
  md: "min-h-10 px-4 py-2 text-sm rounded-lg",
  lg: "min-h-11 px-5 py-2.5 text-base rounded-lg",
};

const BASE_BUTTON_CLASSES =
  "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 ease-out active:scale-[0.99] cursor-pointer disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled,
  children,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`${BASE_BUTTON_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/** Accessible single-element navigation control styled cleanly as a Button without nested interactive elements. */
export function LinkButton({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      className={`${BASE_BUTTON_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: ButtonVariant;
  size?: "sm" | "md";
}

export function IconButton({
  label,
  variant = "outline",
  size = "md",
  className = "",
  children,
  type = "button",
  ...props
}: IconButtonProps) {
  const dims = size === "sm" ? "h-9 w-9 rounded-lg" : "h-10 w-10 rounded-lg";
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`${BASE_BUTTON_CLASSES} ${VARIANT_CLASSES[variant]} ${dims} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
