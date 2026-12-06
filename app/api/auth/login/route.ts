import { NextResponse } from "next/server";
import { publicBackendRequest } from "@/lib/api";
import {
  isSameOrigin,
  problemFromBackend,
  problemResponse,
  readJsonBody,
  text,
} from "@/lib/auth-http";
import { sessionCookieOptions } from "@/lib/session";
import type { LoginResponse } from "@/lib/types";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return problemResponse(
      403,
      "access_denied",
      "El origen de la petición no está permitido.",
    );
  }

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const email = text(parsed.body.email).trim();
  const password = text(parsed.body.password);

  const fieldErrors: Record<string, string> = {};
  if (!email) fieldErrors.email = "El correo es obligatorio.";
  if (!password) fieldErrors.password = "La contraseña es obligatoria.";
  if (Object.keys(fieldErrors).length > 0) {
    return problemResponse(
      400,
      "validation_failed",
      "Revisa los campos marcados.",
      fieldErrors,
    );
  }

  const result = await publicBackendRequest<LoginResponse>(
    "/api/v1/auth/login",
    {
      method: "POST",
      body: { email, password },
    },
  );

  if (result.status !== 200) {
    return problemFromBackend(result.data, result.status);
  }

  const login = result.data;
  const response = NextResponse.json(
    { user: login.user },
    { headers: { "cache-control": "no-store" } },
  );
  response.cookies.set(
    sessionCookieOptions(login.accessToken, login.expiresAt),
  );
  return response;
}
