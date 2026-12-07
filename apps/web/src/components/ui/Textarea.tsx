import type { TextareaHTMLAttributes } from "react";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
  resize?: "none" | "vertical" | "horizontal" | "both";
};

const resizeStyles = {
  none: "resize-none",
  vertical: "resize-y",
  horizontal: "resize-x",
  both: "resize",
};

export function Textarea({
  invalid = false,
  resize = "vertical",
  className = "",
  rows = 4,
  "aria-invalid": ariaInvalid,
  ...props
}: TextareaProps) {
  const hasError =
    invalid || ariaInvalid === true || ariaInvalid === "true";

  return (
    <textarea
      rows={rows}
      aria-invalid={hasError ? true : ariaInvalid}
      className={[
        "field h-auto min-h-28 py-3 leading-6",
        resizeStyles[resize],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
