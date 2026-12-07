import type { ReactNode } from "react";
import { notFound } from "next/navigation";

// Diagnostics dump auth config and session data. Never serve in production.
export default function AuthCheckLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
