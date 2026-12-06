import { NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/auth-http";
import { SESSION_COOKIE } from "@/lib/session";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { code: "access_denied", detail: "Origen no permitido." },
      { status: 403 },
    );
  }

  const response = NextResponse.redirect(new URL("/login", request.url), {
    status: 303,
  });
  response.cookies.delete(SESSION_COOKIE);
  response.headers.set("cache-control", "no-store");
  return response;
}
