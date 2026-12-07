import { Suspense } from "react";
import ResetPasswordForm from "./ResetPasswordForm";

async function ResetPasswordContent({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  const decodedKey = decodeURIComponent(key);

  return <ResetPasswordForm resetKey={decodedKey} />;
}

export default function ResetPasswordPage({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <section className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">
            Reset your password
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Enter and confirm your new password.
          </p>
        </div>

        <Suspense
          fallback={
            <p className="text-center text-sm text-gray-600">
              Loading password reset page...
            </p>
          }
        >
          <ResetPasswordContent params={params} />
        </Suspense>
      </section>
    </main>
  );
}
