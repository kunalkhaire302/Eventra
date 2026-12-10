import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "danger" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#22634D] text-white hover:bg-[#194D3B] disabled:bg-[#22634D]/50 border border-transparent",
  secondary:
    "bg-[#EEF2EF] text-[#14251F] hover:bg-[#E1E7E3] disabled:opacity-50 border border-[#E1E7E3]",
  outline:
    "bg-white text-[#14251F] hover:bg-[#F7F7F2] disabled:opacity-50 border border-[#E1E7E3]",
  danger:
    "bg-[#B91C1C] text-white hover:bg-[#991B1B] disabled:bg-[#B91C1C]/50 border border-transparent",
  ghost:
    "bg-transparent text-[#14251F] hover:bg-[#EEF2EF] disabled:opacity-50 border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 py-1.5 text-sm rounded-md",
  md: "min-h-10 px-4 py-2 text-sm rounded-lg",
  lg: "min-h-11 px-5 py-2.5 text-base rounded-lg",
};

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
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22634D] focus-visible:ring-offset-2 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
