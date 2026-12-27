import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "inverse"
  | "danger"
  | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-terra text-white hover:bg-terra-hover active:bg-terra-active",
  secondary: "border border-control bg-surface text-fg hover:bg-subtle",
  outline: "border border-control bg-surface text-fg hover:bg-subtle",
  ghost: "text-fg hover:bg-subtle",
  inverse: "bg-chalk text-ink hover:bg-white",
  danger: "bg-danger text-white hover:bg-danger-hover",
  link: "text-zellige underline underline-offset-2 hover:text-zellige-dark dark:text-zellige-light dark:hover:text-white"
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-11 px-3 text-[13px]",
  md: "min-h-11 px-4 text-sm",
  lg: "min-h-12 px-6 text-[15px]",
  icon: "h-11 w-11 p-0"
};

export function buttonStyles(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string
) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-sm font-semibold leading-5 transition-[color,background-color,border-color,opacity,transform] duration-fast motion-safe:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:motion-safe:active:scale-100",
    variantClasses[variant],
    sizeClasses[size],
    className
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "md", loading, children, disabled, type = "button", ...props },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={buttonStyles(variant, size, className)}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

interface ButtonLinkProps {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
  target?: string;
  rel?: string;
  "aria-label"?: string;
  onClick?: () => void;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link href={href} className={buttonStyles(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}
