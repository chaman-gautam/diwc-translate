"use client";

import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

type HealthResponse = {
  status: string;
  service: string;
  message: string;
};

export default function ApiHealthCheck() {
  const { data, isLoading, isError, error, refetch } = useQuery<
    HealthResponse,
    Error
  >({
    queryKey: ["backend-health"],
    queryFn: () => apiRequest<HealthResponse>("health/"),
  });

  return (
    <section className="w-full max-w-xl rounded-xl border border-gray-200 p-6">
      <h2 className="text-lg font-semibold">Backend Connection</h2>

      {isLoading && (
        <p className="mt-3 text-gray-500">Checking connection...</p>
      )}

      {data && (
        <div className="mt-3 space-y-2">
          <p className="font-medium text-green-700">Connected successfully</p>
          <p>Service: {data.service}</p>
          <p>Status: {data.status}</p>
          <p className="text-sm text-gray-500">{data.message}</p>
        </div>
      )}

      {isError && (
        <div className="mt-3 space-y-2">
          <p className="text-red-600">Connection failed: {error.message}</p>

          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-md border px-3 py-2 text-sm hover:bg-gray-100"
          >
            Retry connection
          </button>
        </div>
      )}
    </section>
  );
}
