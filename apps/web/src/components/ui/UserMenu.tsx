"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { allauthRequest } from "@/lib/api";
import { Button } from "./Button";

type UserMenuProps = {
  name: string;
  email?: string;
  role?: string;
  avatarUrl?: string;
};

export function UserMenu({
  name,
  email,
  role,
  avatarUrl,
}: UserMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  async function handleLogout() {
    setLoading(true);
    setError("");

    try {
      await allauthRequest("auth/session", {
        method: "DELETE",
      });

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to log out.",
      );
      setLoading(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Open user menu"
        onClick={() => setOpen((current) => !current)}
        className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt=""
            className="h-9 w-9 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand">
            {initials || "U"}
          </span>
        )}

        <span className="hidden min-w-0 text-left sm:block">
          <span className="block max-w-40 truncate text-sm font-medium text-foreground">
            {name}
          </span>
          {role && (
            <span className="block text-xs text-muted-text">
              {role}
            </span>
          )}
        </span>

        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className={`h-4 w-4 text-muted-text transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path
            d="m5 7.5 5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close user menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />

          <div
            role="menu"
            className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-border bg-surface p-2 shadow-lg"
          >
            <div className="border-b border-border px-3 py-3">
              <p className="truncate text-sm font-semibold text-foreground">
                {name}
              </p>
              {email && (
                <p className="mt-1 truncate text-xs text-muted-text">
                  {email}
                </p>
              )}
            </div>

            <div className="pt-2">
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start text-danger-text hover:bg-danger-bg"
                disabled={loading}
                onClick={handleLogout}
              >
                {loading ? "Logging out..." : "Log out"}
              </Button>
            </div>

            {error && (
              <p role="alert" className="px-3 py-2 text-xs text-danger-text">
                {error}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
