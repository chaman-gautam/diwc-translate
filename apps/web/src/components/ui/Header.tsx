import type { HTMLAttributes, ReactNode } from "react";

type HeaderProps = HTMLAttributes<HTMLElement> & {
  left?: ReactNode;
  title?: string;
  description?: string;
  right?: ReactNode;
};

export function Header({
  left,
  title,
  description,
  right,
  className = "",
  children,
  ...props
}: HeaderProps) {
  return (
    <header
      className={`flex min-h-[var(--header-height)] items-center justify-between gap-4 border-b border-border bg-surface px-4 sm:px-6 ${className}`.trim()}
      {...props}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        {left && <div className="shrink-0">{left}</div>}

        {(title || description) && (
          <div className="min-w-0">
            {title && (
              <h1 className="truncate text-base font-semibold text-foreground">
                {title}
              </h1>
            )}

            {description && (
              <p className="truncate text-xs text-muted-text">
                {description}
              </p>
            )}
          </div>
        )}

        {children}
      </div>

      {right && (
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {right}
        </div>
      )}
    </header>
  );
}
