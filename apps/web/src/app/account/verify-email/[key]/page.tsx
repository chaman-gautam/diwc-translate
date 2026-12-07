import { Suspense } from "react";
import VerifyEmailForm from "./VerifyEmailForm";

type PageProps = {
  params: Promise<{
    key: string;
  }>;
};

export default function VerifyEmailPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-gray-50">
          <p className="text-gray-600">Loading verification page...</p>
        </main>
      }
    >
      <VerificationContent params={params} />
    </Suspense>
  );
}

async function VerificationContent({ params }: PageProps) {
  const { key } = await params;

  return <VerifyEmailForm verificationKey={key} />;
}
