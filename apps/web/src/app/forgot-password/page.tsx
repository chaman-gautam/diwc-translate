"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { allauthRequest } from "@/lib/api";
import { formatAuthErrors, type AllauthError } from "@/lib/auth-errors";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert } from "@/components/auth/Alert";
import { FormField } from "@/components/auth/FormField";

type ResetRequestResponse = {
  status?: number;
  data?: { errors?: AllauthError[] };
};

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSent(false);

    try {
      const response = await allauthRequest<ResetRequestResponse>(
        "auth/password/request",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        },
      );

      if (response.data?.errors?.length) {
        setError(formatAuthErrors(response.data.errors, "Request failed."));
      } else {
        setSent(true);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to request a password reset.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Forgot your password?"
      description="Enter your registered email address and we will send you a link to reset it."
      footer={
        <>
          Remember your password?{" "}
          <Link
            href="/login"
            className="font-semibold text-brand hover:underline"
          >
            Back to sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" aria-busy={loading}>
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

        {error && <Alert tone="error">{error}</Alert>}
        {sent && (
          <Alert tone="success">
            If an account exists for that address, a reset link is on its way.
          </Alert>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full"
        >
          {loading ? "Sending..." : "Send reset link"}
        </button>
      </form>
    </AuthShell>
  );
}
