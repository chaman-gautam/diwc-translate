"use client";

import { useState } from "react";
import Link from "next/link";
import { allauthRequest } from "@/lib/api";

type VerifyResponse = {
  status?: number;
  data?: {
    errors?: unknown;
    flows?: { id: string }[];
  };
  meta?: {
    is_authenticated?: boolean;
  };
};

type Props = {
  verificationKey: string;
};

export default function VerifyEmailForm({ verificationKey }: Props) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);

  async function handleVerification() {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const decodedKey = decodeURIComponent(verificationKey);

      if (!decodedKey) {
        setError("Verification key is missing.");
        return;
      }

      const response = await allauthRequest<VerifyResponse>(
        "auth/email/verify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            key: decodedKey,
          }),
        },
      );

      // Allauth can return 401 after successful verification
      // when the user still needs to log in.
      const verificationSucceeded =
        response.status === 200 ||
        (response.status === 401 &&
          response.data?.flows?.some(
            (flow) => flow.id === "login" || flow.id === "signup",
          ));

      if (verificationSucceeded) {
        setVerified(true);
        setMessage(
          "Your email address has been verified successfully. You can now log in.",
        );
      } else {
        setError(JSON.stringify(response.data?.errors ?? response, null, 2));
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Email verification failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <section className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Verify your email</h1>

        <p className="mt-3 text-sm text-gray-600">
          Confirm your email address to activate your account.
        </p>

        {message && (
          <div className="mt-6 rounded-lg bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-lg bg-red-50 p-4 text-left text-sm text-red-700">
            <p className="font-semibold">Verification failed</p>
            <pre className="mt-2 whitespace-pre-wrap">{error}</pre>
          </div>
        )}

        {!verified && (
          <button
            type="button"
            onClick={handleVerification}
            disabled={loading || !verificationKey}
            className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify email address"}
          </button>
        )}

        {verified && (
          <Link
            href="/login"
            className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            Continue to login
          </Link>
        )}
      </section>
    </main>
  );
}
