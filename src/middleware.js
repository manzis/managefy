// middleware.js at root level
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

export async function middleware(req) {
  console.log("🔐 Middleware running for:", req.nextUrl.pathname);

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  // Public paths
  if (
    pathname.startsWith("/api") ||
    pathname === "/login" ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Handle root route (/)
  if (pathname === "/") {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    // Both admin and employee go to dashboard
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // Not logged in
  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Protect /dashboard
  if (pathname.startsWith("/dashboard")) {
    if (token.role !== "admin" && token.role !== "employee") {
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }
    if (token.role === "admin" && !token.company_id) {
      return NextResponse.redirect(new URL("/setup-company", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard", "/dashboard/:path*"],
};
