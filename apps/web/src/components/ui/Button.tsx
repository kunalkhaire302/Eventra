import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { Link, type LinkProps } from "react-router-dom";

export type ButtonVariant =
  | "primary"
  | "velvet"
  | "champagne"
  | "secondary"
  | "outline"
  | "danger"
  | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-bordeaux)] text-[var(--color-white-surface)] hover:bg-[var(--color-bordeaux-hover)] disabled:opacity-50 border border-transparent shadow-[var(--shadow-xs)]",
  velvet:
    "bg-[var(--color-velvet)] text-[var(--color-dark-fg)] hover:bg-[var(--color-plum)] disabled:opacity-50 border border-[var(--color-dark-border)] shadow-[var(--shadow-xs)]",
  champagne:
    "bg-[var(--color-champagne)] text-[var(--color-velvet)] hover:bg-[var(--color-champagne-hover)] font-semibold disabled:opacity-50 border border-transparent shadow-[var(--shadow-xs)]",
  secondary:
    "bg-[var(--color-surface-subtle)] text-[var(--color-fg)] hover:bg-[#E7DDD2] disabled:opacity-50 border border-[var(--color-border)]",
  outline:
    "bg-[var(--color-surface)] text-[var(--color-fg)] hover:bg-[var(--color-surface-subtle)] hover:border-[var(--color-border-strong)] disabled:opacity-50 border border-[var(--color-border)]",
  danger:
    "bg-[var(--color-danger)] text-[var(--color-white-surface)] hover:bg-[var(--color-danger-fg)] disabled:opacity-50 border border-transparent shadow-[var(--shadow-xs)]",
  ghost:
    "bg-transparent text-[var(--color-fg)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-50 border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 py-1.5 text-sm rounded-[var(--radius-md)]",
  md: "min-h-10 px-4 py-2 text-sm rounded-[var(--radius-md)]",
  lg: "min-h-11 px-5 py-2.5 text-sm font-semibold tracking-wide rounded-[var(--radius-md)]",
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

/** Accessible single-element navigation control styled as a Button without nested interactive elements. */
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
  const dim = size === "sm" ? "h-9 w-9" : "h-10 w-10";
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`${BASE_BUTTON_CLASSES} ${VARIANT_CLASSES[variant]} ${dim} rounded-[var(--radius-md)] ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
