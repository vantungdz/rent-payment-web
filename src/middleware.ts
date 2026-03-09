import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "rent-payment-secret-change-in-production"
);

async function getPayload(request: NextRequest): Promise<{ userId: string; role: string } | null> {
  const token = request.cookies.get("token")?.value ?? request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? null;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      userId: String((payload as { userId?: string }).userId ?? ""),
      role: String((payload as { role?: string }).role ?? "member"),
    };
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/login") {
    const payload = await getPayload(request);
    if (payload) {
      const url = request.nextUrl.clone();
      url.pathname = payload.role === "admin" ? "/dashboard" : "/member/bills";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const isAdminRoute = pathname === "/dashboard" || pathname.startsWith("/dashboard/") ||
    pathname === "/bills" || pathname.startsWith("/bills/") ||
    pathname === "/users" || pathname.startsWith("/users/");
  const isMemberRoute = pathname === "/member" || pathname.startsWith("/member/");

  if (!isAdminRoute && !isMemberRoute) {
    return NextResponse.next();
  }

  const payload = await getPayload(request);
  if (!payload) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (isAdminRoute && payload.role !== "admin") {
    const url = request.nextUrl.clone();
    url.pathname = "/member/bills";
    return NextResponse.redirect(url);
  }

  if (isMemberRoute && payload.role !== "member") {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/bills", "/bills/:path*", "/users", "/users/:path*", "/member", "/member/:path*", "/login"],
};
