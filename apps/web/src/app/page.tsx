import ApiHealthCheck from "@/components/ApiHealthCheck";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-gray-50 p-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">
          Document Translation Portal
        </h1>

        <p className="mt-2 text-gray-600">Development Environment</p>
      </div>

      <ApiHealthCheck />
    </main>
  );
}
