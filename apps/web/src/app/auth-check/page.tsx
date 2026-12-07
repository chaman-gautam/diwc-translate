"use client";

import { useState } from "react";
import { allauthRequest } from "@/lib/api";

type CheckResult = {
  config?: unknown;
  session?: unknown;
  csrfCookie?: boolean;
  error?: string;
};

const hasCsrfCookie = () =>
  document.cookie.split("; ").some((c) => c.startsWith("csrftoken="));

export default function AuthCheckPage() {
  const [result, setResult] = useState<CheckResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function run(task: () => Promise<CheckResult>, fallback: string) {
    setLoading(true);
    setResult(null);
    try {
      setResult(await task());
    } catch (error) {
      setResult({ error: error instanceof Error ? error.message : fallback });
    } finally {
      setLoading(false);
    }
  }

  const runChecks = () =>
    run(async () => {
      const config = await allauthRequest("config");
      const session = await allauthRequest("auth/session");
      return { config, session, csrfCookie: hasCsrfCookie() };
    }, "Unknown authentication error");

  const logout = () =>
    run(async () => {
      const session = await allauthRequest("auth/session", {
        method: "DELETE",
      });
      return { session, csrfCookie: hasCsrfCookie() };
    }, "Logout failed");

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-semibold">Authentication diagnostics</h1>
      <p className="mt-2 text-secondary-text">
        Development only. Tests the connection between Next.js and Django
        Allauth.
      </p>

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={runChecks}
          disabled={loading}
          className="btn btn-primary"
        >
          {loading ? "Running..." : "Run checks"}
        </button>
        <button
          type="button"
          onClick={logout}
          disabled={loading}
          className="btn btn-secondary"
        >
          Log out
        </button>
      </div>

      {result && (
        <section className="mt-6 space-y-4">
          {result.error && (
            <p className="text-danger-text">Error: {result.error}</p>
          )}

          <div>
            <h2 className="font-semibold">CSRF cookie</h2>
            <p>{result.csrfCookie ? "Present" : "Missing"}</p>
          </div>

          {(["config", "session"] as const).map((key) => (
            <div key={key}>
              <h2 className="font-semibold">
                {key === "config"
                  ? "Allauth configuration"
                  : "Authentication session"}
              </h2>
              <pre className="mt-2 overflow-auto rounded-lg bg-surface-hover p-4 text-sm">
                {JSON.stringify(result[key], null, 2)}
              </pre>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
