import type { InputHTMLAttributes } from "react";
import { cn } from "../utils/cn";

export type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  hint?: string;
  error?: string | null;
  wrapperClassName?: string;
};

/**
 * One label/input/hint-or-error recipe for every form on the product.
 * The error is paired with an icon and text, never carried by colour alone.
 */
const Field = ({
  id,
  label,
  hint,
  error,
  wrapperClassName,
  className,
  ...rest
}: FieldProps) => {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>

      <input
        id={id}
        name={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "h-12 w-full rounded-control border bg-surface-raised px-4 text-ink",
          "transition-colors duration-200",
          error ? "border-danger" : "border-line hover:border-line-strong focus:border-iris-500",
          className,
        )}
        {...rest}
      />

      {error ? (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-sm text-danger">
          <svg viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 size-4 shrink-0 fill-current">
            <path d="M10 1.8a8.2 8.2 0 100 16.4 8.2 8.2 0 000-16.4zm-.9 5.2a.9.9 0 011.8 0v4.4a.9.9 0 01-1.8 0V7zm.9 8.2a1.15 1.15 0 110-2.3 1.15 1.15 0 010 2.3z" />
          </svg>
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export default Field;
