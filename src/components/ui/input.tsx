import { CircleAlert } from "lucide-react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helper?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helper, leading, trailing, id, required, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;
    const describedBy =
      [error ? errorId : null, helper ? helperId : null].filter(Boolean).join(" ") ||
      undefined;

    return (
      <div className="w-full">
        {label ? (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-[13px] font-semibold leading-[18px] text-fg"
          >
            {label}
            {required ? (
              <span className="ms-0.5 font-normal text-muted" aria-hidden="true">
                {" "}
                *
              </span>
            ) : null}
          </label>
        ) : null}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              "field-control h-12 md:h-11",
              leading && "ps-10",
              trailing && "pe-12",
              className
            )}
            {...props}
          />
          {leading ? (
            <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3.5">
              {leading}
            </div>
          ) : null}
          {trailing ? (
            <div className="absolute inset-y-0 end-1 flex items-center">{trailing}</div>
          ) : null}
        </div>
        {helper && !error ? (
          <p id={helperId} className="mt-1.5 text-xs leading-5 text-muted">
            {helper}
          </p>
        ) : null}
        {error ? (
          <p
            id={errorId}
            role="alert"
            className="mt-1.5 flex items-start gap-1.5 text-xs font-medium leading-5 text-danger-text"
          >
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
