import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

/**
 * PRODUCTION-GRADE AUTH HANDLER
 * Using the explicit GET/POST export pattern for maximum compatibility 
 * with Next.js App Router and edge-case routing scenarios.
 */

const handler = NextAuth(authOptions);

export async function GET(req: Request, res: any) {
  return await handler(req, res);
}

export async function POST(req: Request, res: any) {
  return await handler(req, res);
}
