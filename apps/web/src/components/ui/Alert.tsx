import type { HTMLAttributes, ReactNode } from "react";

type AlertVariant = "success" | "warning" | "danger" | "info";

type AlertProps = HTMLAttributes<HTMLDivElement> & {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
};

const variantStyles: Record<AlertVariant, string> = {
  success: "border-success/30 bg-success-bg text-success-text",
  warning: "border-warning/30 bg-warning-bg text-warning-text",
  danger: "border-danger/30 bg-danger-bg text-danger-text",
  info: "border-info/30 bg-info-bg text-info-text",
};

export function Alert({
  variant = "info",
  title,
  children,
  className = "",
  role,
  ...props
}: AlertProps) {
  return (
    <div
      role={role ?? (variant === "danger" ? "alert" : "status")}
      className={[
        "rounded-lg border p-4 text-sm",
        variantStyles[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {title && <p className="mb-1 font-semibold">{title}</p>}
      <div>{children}</div>
    </div>
  );
}
