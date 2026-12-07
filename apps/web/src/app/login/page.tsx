"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { allauthRequest } from "@/lib/api";
import { formatAuthErrors, type AllauthError } from "@/lib/auth-errors";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert } from "@/components/auth/Alert";
import { FormField } from "@/components/auth/FormField";

type LoginResponse = {
  status?: number;
  data?: {
    flows?: { id: string; is_pending?: boolean }[];
    errors?: AllauthError[];
  };
  meta?: { is_authenticated?: boolean };
};

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await allauthRequest<LoginResponse>("auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (response.status === 200 && response.meta?.is_authenticated === true) {
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      if (response.data?.errors?.length) {
        setError(formatAuthErrors(response.data.errors, "Sign-in failed."));
      } else if (response.data?.flows?.some((f) => f.id === "verify_email")) {
        setError("Verify your email address before signing in.");
      } else {
        setError(
          "Sign-in needs an extra step that this page does not support yet.",
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to your Document Translation Portal account."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-brand hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleLogin} className="space-y-5" aria-busy={loading}>
        <FormField
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />

        <div>
          <FormField
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />
          <div className="mt-2 text-right">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-brand hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        {error && <Alert tone="error">{error}</Alert>}

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </AuthShell>
  );
}
