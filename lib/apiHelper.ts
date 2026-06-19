import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongodb";

/**
 * PRODUCTION-READY API HELPERS
 * Centralized logic for authentication, role validation, and standardizing responses.
 */

export type UserRole = "admin" | "teacher" | "student";

export interface SessionContext {
  user: any;
  session: any;
  role: UserRole;
  error?: string;
  status?: number;
}

/**
 * Validates the current session and checks for required roles.
 * Returns the session context or an error object.
 */
export async function validateSession(allowedRoles: UserRole[] = []): Promise<SessionContext> {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return { user: null, session: null, role: "student", error: "Authentication required", status: 401 };
    }

    const user = session.user as any;
    const userRole = user.role as UserRole;

    // 1. Check for Admin Override (Global Access)
    const isAdmin = userRole === "admin" || (user.email && user.email === process.env.ADMIN_EMAIL);
    if (isAdmin) {
      return { user, session, role: "admin" };
    }

    // 2. Check for Specific Role Permissions
    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
      return { user, session, role: userRole, error: `Access Denied. Required role: ${allowedRoles.join(' or ')}`, status: 403 };
    }

    return { user, session, role: userRole };
  } catch (err) {
    return { user: null, session: null, role: "student", error: "Internal security check failed", status: 500 };
  }
}

/**
 * Standardized Success Response
 */
export function apiSuccess(data: any, status: number = 200) {
  return NextResponse.json({
    success: true,
    data,
    timestamp: new Date().toISOString()
  }, { status });
}

/**
 * Standardized Error Response
 */
export function apiError(message: string, status: number = 400) {
  return NextResponse.json({
    success: false,
    error: message,
    timestamp: new Date().toISOString()
  }, { status });
}

/**
 * Wraps a route handler with standardized error catching
 */
export function withCatch(handler: Function) {
  return async (...args: any[]) => {
    try {
      return await handler(...args);
    } catch (error: any) {
      console.error("[API_CRITICAL_ERROR]:", error);
      return apiError(error.message || "An unexpected system error occurred", 500);
    }
  };
}
