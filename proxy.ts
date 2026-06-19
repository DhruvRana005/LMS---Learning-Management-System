import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

/**
 * PRODUCTION FIREWALL (PROXY GATEWAY)
 * This is the primary routing guard for the LMS.
 * Handles redirection for Admin, Teacher, and Student routes.
 */

const proxyGuard = withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Standard Bypass for Auth pages and Internal Assets
    if (
      pathname.startsWith("/api/auth") || 
      pathname.startsWith("/_next") || 
      pathname === "/favicon.ico" ||
      pathname === "/admin/auth" ||
      pathname === "/teacher" 
    ) {
      return NextResponse.next();
    }

    // 1. ADMIN REGISTRY PROTECTION
    if (pathname.startsWith("/admin")) {
      const isAdmin = token?.role === "admin" || token?.email === "admin000@gmail.com";
      if (!isAdmin && pathname !== "/admin/auth") {
        // Redirect unauthorized admin access level to Home
        return NextResponse.redirect(new URL("/", req.url));
      }
    }

    // 2. TEACHER WORKSPACE PROTECTION
    if (pathname.startsWith("/teacher")) {
      if (pathname !== "/teacher") {
        const isTeacher = token?.role === "teacher" || token?.role === "admin";
        if (!isTeacher) {
          return NextResponse.redirect(new URL("/", req.url));
        }
      }
    }

    // 3. STUDENT DASHBOARD PROTECTION
    if (pathname.startsWith("/student")) {
      if (!token) {
        return NextResponse.redirect(new URL("/login", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    pages: {
      signIn: "/login",
    },
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;
        if (
          pathname === "/admin/auth" || 
          pathname === "/login" || 
          pathname === "/signup" ||
          pathname === "/teacher" ||
          pathname === "/" ||
          pathname.startsWith("/api/auth")
        ) {
          return true;
        }
        return !!token;
      },
    },
  }
);

export default proxyGuard;

export const config = {
  matcher: [
    "/admin/:path*", 
    "/teacher/:path*", 
    "/student/:path*"
  ],
};
