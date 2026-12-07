import type { InputHTMLAttributes, ReactNode } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
};

export function Input({
  invalid = false,
  leftIcon,
  rightIcon,
  className = "",
  "aria-invalid": ariaInvalid,
  ...props
}: InputProps) {
  const hasError =
    invalid || ariaInvalid === true || ariaInvalid === "true";

  return (
    <div className="relative w-full">
      {leftIcon && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-text">
          {leftIcon}
        </span>
      )}

      <input
        aria-invalid={hasError ? true : ariaInvalid}
        className={[
          "field",
          leftIcon ? "pl-10" : "",
          rightIcon ? "pr-10" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      />

      {rightIcon && (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted-text">
          {rightIcon}
        </span>
      )}
    </div>
  );
}
