import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!apiBaseUrl) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const apiOrigin = new URL(apiBaseUrl).origin;

  try {
    const response = await fetch(
      `${apiOrigin}/_allauth/browser/v1/auth/session`,
      {
        method: "GET",
        headers: {
          Cookie: request.headers.get("cookie") ?? "",
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const session = await response.json();

    if (session.meta?.is_authenticated === true) {
      return NextResponse.next();
    }

    return NextResponse.redirect(new URL("/login", request.url));
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
