import type { SelectHTMLAttributes, ReactNode } from "react";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean;
  placeholder?: string;
  children: ReactNode;
};

export function Select({
  invalid = false,
  placeholder,
  className = "",
  children,
  "aria-invalid": ariaInvalid,
  ...props
}: SelectProps) {
  const hasError =
    invalid || ariaInvalid === true || ariaInvalid === "true";

  return (
    <div className="relative w-full">
      <select
        aria-invalid={hasError ? true : ariaInvalid}
        className={[
          "field appearance-none pr-10",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {children}
      </select>

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-text"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}
