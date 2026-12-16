import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "../utils/cn";

export type ButtonVariant = "primary" | "ghost" | "quiet";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-control font-semibold " +
  "transition-[transform,background-color,border-color,color,filter,box-shadow] duration-200 " +
  "ease-out select-none active:scale-[.97] " +
  "disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris-500";

const variants: Record<ButtonVariant, string> = {
  // Label is white on iris-500 → iris-600: 4.6:1 to 6.3:1, top to bottom.
  primary: "cta-fill border border-iris-400/35 text-white shadow-iris hover:brightness-110",
  ghost:
    "border border-line-strong bg-surface-raised/50 text-ink hover:border-iris-500 hover:bg-surface-raised",
  quiet: "text-ink-muted hover:bg-surface-raised/60 hover:text-ink",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-10 px-4 text-[0.9375rem]",
  md: "h-12 px-5",
  lg: "h-14 px-7 text-lg",
};

export function buttonStyles(variant: ButtonVariant = "primary", size: ButtonSize = "md") {
  return cn(base, variants[variant], sizes[size]);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  children: ReactNode;
};

export const Button = ({
  variant = "primary",
  size = "md",
  block = false,
  className,
  type = "button",
  children,
  ...rest
}: ButtonProps) => (
  <button
    type={type}
    className={cn(buttonStyles(variant, size), block && "w-full", className)}
    {...rest}
  >
    {children}
  </button>
);

type LinkButtonProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  children: ReactNode;
};

export const LinkButton = ({
  to,
  variant = "primary",
  size = "md",
  block = false,
  className,
  children,
  ...rest
}: LinkButtonProps) => (
  <Link
    to={to}
    className={cn(buttonStyles(variant, size), block && "w-full", className)}
    {...rest}
  >
    {children}
  </Link>
);

export default Button;
