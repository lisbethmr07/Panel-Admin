import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "outline";
type Size = "sm" | "md";

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-primary-600 text-background-50 hover:bg-primary-700 focus-visible:ring-primary-300",
  secondary:
    "bg-secondary-100 text-secondary-900 hover:bg-secondary-200 focus-visible:ring-secondary-300",
  ghost:
    "bg-transparent text-foreground-700 hover:bg-background-200 focus-visible:ring-background-300",
  outline:
    "bg-background-50 text-foreground-800 border border-background-300 hover:border-primary-300 hover:text-primary-800 focus-visible:ring-primary-200",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-8 px-3 text-[12px] gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: string;
  children?: ReactNode;
}

export default function Button({
  variant = "primary",
  size = "md",
  icon,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {icon && (
        <span className="flex h-4 w-4 items-center justify-center">
          <i className={`${icon} text-[15px] leading-none`} aria-hidden="true" />
        </span>
      )}
      {children}
    </button>
  );
}