import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
}

export default function Button({ isLoading, children, disabled, className = "", ...rest }: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={`w-full rounded-md bg-primary text-white text-sm font-medium py-2.5 font-body
        transition-colors hover:bg-primary-dark disabled:opacity-60 disabled:cursor-not-allowed
        focus-visible:ring-2 focus-visible:ring-primary/50 ${className}`}
      {...rest}
    >
      {isLoading ? "Please wait…" : children}
    </button>
  );
}
