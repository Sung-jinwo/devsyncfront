import "server-only";

import { cookies } from "next/headers";

export const SESSION_COOKIE = "devsync_token";

export interface SessionCookieOptions {
  name: string;
  value: string;
  httpOnly: boolean;
  sameSite: "lax";
  secure: boolean;
  path: string;
  maxAge: number;
}

export async function readSessionToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value;
}

export function sessionCookieOptions(
  token: string,
  expiresAt?: string,
): SessionCookieOptions {
  const parsedExpiry = expiresAt ? Date.parse(expiresAt) : Number.NaN;
  const secondsUntilExpiry = Number.isFinite(parsedExpiry)
    ? Math.floor((parsedExpiry - Date.now()) / 1000)
    : 60 * 60 * 8;

  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.min(Math.max(secondsUntilExpiry, 60), 60 * 60 * 24 * 30),
  };
}
