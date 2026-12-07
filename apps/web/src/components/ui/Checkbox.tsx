import type { InputHTMLAttributes, ReactNode } from "react";

type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  label: ReactNode;
  description?: string;
};

export function Checkbox({
  label,
  description,
  id,
  className = "",
  ...props
}: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={[
        "inline-flex w-fit cursor-pointer items-start gap-3",
        "has-[:disabled]:cursor-not-allowed",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <input
        {...props}
        id={id}
        type="checkbox"
        className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
      />

      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium text-foreground">
          {label}
        </span>

        {description && (
          <span className="text-xs text-muted-text">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}
