function getApiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!url) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
  }

  return url;
}

const API_BASE_URL = getApiBaseUrl();
const API_ORIGIN = new URL(API_BASE_URL).origin;
const ALLAUTH_BASE_URL = `${API_ORIGIN}/_allauth/browser/v1`;

if (!API_BASE_URL) {
  throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
}

// const API_ORIGIN = new URL(API_BASE_URL).origin;
// const ALLAUTH_BASE_URL = `${API_ORIGIN}/_allauth/browser/v1`;

type ApiOptions = RequestInit & {
  params?: Record<string, string>;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${name}=`));

  return cookie
    ? decodeURIComponent(cookie.split("=").slice(1).join("="))
    : null;
}

async function ensureCsrfToken(): Promise<string> {
  let token = getCookie("csrftoken");

  if (token) {
    return token;
  }

  await fetch(`${ALLAUTH_BASE_URL}/config`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  token = getCookie("csrftoken");

  if (!token) {
    throw new Error("Unable to initialize the CSRF token.");
  }

  return token;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type");

  const data = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && "errors" in data
        ? JSON.stringify(data.errors)
        : `API request failed: ${response.status}`;

    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions = {},
): Promise<T> {
  const { params, headers, ...requestOptions } = options;

  const url = new URL(
    `${API_BASE_URL.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`,
  );

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  const method = (requestOptions.method ?? "GET").toUpperCase();
  const requestHeaders = new Headers(headers);

  if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
    requestHeaders.set("X-CSRFToken", await ensureCsrfToken());
  }

  return parseResponse<T>(
    await fetch(url.toString(), {
      ...requestOptions,
      method,
      credentials: "include",
      headers: requestHeaders,
    }),
  );
}

export async function allauthRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();
  const requestHeaders = new Headers(options.headers);

  if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
    requestHeaders.set("X-CSRFToken", await ensureCsrfToken());
  }

  const response = await fetch(
    `${ALLAUTH_BASE_URL}/${endpoint.replace(/^\//, "")}`,
    {
      ...options,
      method,
      credentials: "include",
      headers: requestHeaders,
    },
  );

  // Allauth uses HTTP 401 for expected unauthenticated states,
  // such as a logged-out session. Return its response body to callers.
  const contentType = response.headers.get("content-type");

  if (contentType?.includes("application/json")) {
    return response.json() as Promise<T>;
  }

  throw new ApiError(
    `Unexpected allauth response: ${response.status}`,
    response.status,
  );
}
