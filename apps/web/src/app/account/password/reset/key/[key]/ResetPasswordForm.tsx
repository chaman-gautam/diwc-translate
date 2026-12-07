"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { allauthRequest } from "@/lib/api";

type ResetResponse = {
  status?: number;
  data?: {
    user?: {
      email?: string;
      display?: string;
    };
    errors?: {
      message?: string;
      code?: string;
      param?: string;
    }[];
    flows?: {
      id: string;
    }[];
  };
  meta?: {
    is_authenticated?: boolean;
  };
};

export default function ResetPasswordForm({ resetKey }: { resetKey: string }) {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(true);
  const [valid, setValid] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function validateKey() {
    setValidating(true);
    setError("");

    try {
      const response = await allauthRequest<ResetResponse>(
        "auth/password/reset",
        {
          method: "GET",
          headers: {
            "X-Password-Reset-Key": resetKey,
          },
        },
      );

      if (response.data?.user) {
        setValid(true);
      } else {
        setError("This password reset link is invalid or has expired.");
      }
    } catch {
      setError("Unable to validate this password reset link.");
    } finally {
      setValidating(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await allauthRequest<ResetResponse>(
        "auth/password/reset",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            key: resetKey,
            password,
          }),
        },
      );

      const hasErrors = response.data?.errors?.length;

      if (hasErrors) {
        setError(
          response
            .data!.errors!.map(
              (item) => item.message || item.code || "Password reset failed",
            )
            .join(", "),
        );
        return;
      }

      setMessage("Your password has been reset successfully.");

      setTimeout(() => {
        router.replace("/login");
        router.refresh();
      }, 1500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to reset your password.",
      );
    } finally {
      setLoading(false);
    }
  }

  // Validate the reset key when this component loads.
  // This function is triggered by the effect below.
  useEffect(() => {
    async function checkResetKey() {
      setValidating(true);
      setError("");

      try {
        const response = await allauthRequest<ResetResponse>(
          "auth/password/reset",
          {
            method: "GET",
            headers: {
              "X-Password-Reset-Key": resetKey,
            },
          },
        );

        if (response.data?.user) {
          setValid(true);
        } else {
          setError("This password reset link is invalid or has expired.");
        }
      } catch {
        setError("Unable to validate this password reset link.");
      } finally {
        setValidating(false);
      }
    }

    void checkResetKey();
  }, [resetKey]);

  if (validating) {
    return (
      <div className="text-center text-sm text-gray-600">
        Validating your password reset link...
      </div>
    );
  }

  if (!valid) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-red-700">{error}</p>

        <Link
          href="/forgot-password"
          className="font-medium text-blue-600 hover:underline"
        >
          Request a new reset link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          New password
        </label>

        <input
          id="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
          placeholder="Enter new password"
        />
      </div>

      <div>
        <label
          htmlFor="confirmPassword"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Confirm new password
        </label>

        <input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
          placeholder="Confirm new password"
        />
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Resetting password..." : "Reset password"}
      </button>
    </form>
  );
}
