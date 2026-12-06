import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

export async function GET(request: Request) {
  const target = new URL("/login", request.url);
  target.searchParams.set("expired", "1");
  const response = NextResponse.redirect(target, { status: 303 });
  response.cookies.delete(SESSION_COOKIE);
  response.headers.set("cache-control", "no-store");
  return response;
}
