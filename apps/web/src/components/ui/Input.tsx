import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { hasError = false, className = "", ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`w-full min-h-10 rounded-lg border bg-white px-3 py-2 text-sm text-[#14251F] placeholder:text-[#65716D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22634D] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-[#F7F7F2] disabled:text-[#65716D] ${
        hasError ? "border-[#B91C1C]" : "border-[#E1E7E3] hover:border-[#65716D]/60"
      } ${className}`}
      {...props}
    />
  );
});

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { hasError = false, className = "", ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#14251F] placeholder:text-[#65716D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22634D] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-[#F7F7F2] ${
        hasError ? "border-[#B91C1C]" : "border-[#E1E7E3] hover:border-[#65716D]/60"
      } ${className}`}
      {...props}
    />
  );
});
