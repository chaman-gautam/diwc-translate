import type { HTMLAttributes, ReactNode } from "react";

type PageHeaderProps = HTMLAttributes<HTMLDivElement> & {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: ReactNode;
  size?: "md" | "lg";
};

export function PageHeader({
  title,
  description,
  eyebrow,
  action,
  size = "lg",
  className = "",
  ...props
}: PageHeaderProps) {
  return (
    <div
      className={`flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between ${className}`.trim()}
      {...props}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-text">
            {eyebrow}
          </p>
        )}

        <h1
          className={
            size === "lg"
              ? "text-2xl font-semibold tracking-tight sm:text-3xl"
              : "text-xl font-semibold tracking-tight"
          }
        >
          {title}
        </h1>

        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-text">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="flex shrink-0 items-center gap-2">
          {action}
        </div>
      )}
    </div>
  );
}
