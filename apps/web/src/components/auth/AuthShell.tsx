import type { ReactNode } from "react";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-lg sm:p-10">
        <div className="mb-8 text-center">
          <div
            aria-hidden="true"
            className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-xl font-bold text-white shadow-md"
          >
            DW
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-secondary-text">
            {description}
          </p>
        </div>

        {children}

        <p className="mt-7 text-center text-sm text-secondary-text">{footer}</p>

        <div className="mt-8 border-t border-border pt-5 text-center">
          <p className="text-xs text-muted-text">
            Secure document translation by DiWConsultix
          </p>
        </div>
      </section>
    </main>
  );
}
