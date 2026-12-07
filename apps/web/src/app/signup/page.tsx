"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { allauthRequest } from "@/lib/api";
import { formatAuthErrors, type AllauthError } from "@/lib/auth-errors";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert } from "@/components/auth/Alert";
import { FormField } from "@/components/auth/FormField";

type SignupResponse = {
  status?: number;
  data?: {
    flows?: { id: string; is_pending?: boolean }[];
    errors?: AllauthError[];
  };
  meta?: { is_authenticated?: boolean };
};

export default function SignupPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await allauthRequest<SignupResponse>("auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          password,
        }),
      });

      if (response.data?.errors?.length) {
        setError(formatAuthErrors(response.data.errors, "Signup failed."));
        return;
      }

      if (response.meta?.is_authenticated) {
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      if (response.data?.flows?.some((flow) => flow.id === "verify_email")) {
        setVerificationSent(true);
        return;
      }

      setError(
        "Your account may have been created, but we could not confirm the next step. Try signing in.",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create your account.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      description="Join the DiWConsultix Document Translation Portal."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-brand hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      {verificationSent ? (
        <div className="space-y-5">
          <Alert tone="success">
            Account created. Check {email.trim()} for the verification link,
            then sign in.
          </Alert>
        </div>
      ) : (
        <form onSubmit={handleSignup} className="space-y-5" aria-busy={loading}>
          <FormField
            id="username"
            label="Username"
            type="text"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Choose a username"
          />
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
          <FormField
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            hint="At least 8 characters."
          />

          {error && <Alert tone="error">{error}</Alert>}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
