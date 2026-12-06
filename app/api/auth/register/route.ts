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
import type { LoginResponse, User } from "@/lib/types";

const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  const displayName = text(parsed.body.displayName).trim();

  const fieldErrors: Record<string, string> = {};
  if (!email) fieldErrors.email = "El correo es obligatorio.";
  else if (email.length > 320 || !EMAIL_PATTERN.test(email)) {
    fieldErrors.email = "Escribe un correo válido.";
  }
  if (!displayName) fieldErrors.displayName = "El nombre es obligatorio.";
  else if (displayName.length > 120) {
    fieldErrors.displayName = "El nombre no puede superar 120 caracteres.";
  }
  if (!password) fieldErrors.password = "La contraseña es obligatoria.";
  else if (password.length < 12 || password.length > 72) {
    fieldErrors.password = "La contraseña debe tener entre 12 y 72 caracteres.";
  } else if (!PASSWORD_PATTERN.test(password)) {
    fieldErrors.password =
      "Incluye al menos una mayúscula, una minúscula y un número.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return problemResponse(
      400,
      "validation_failed",
      "Revisa los campos marcados.",
      fieldErrors,
    );
  }

  const registered = await publicBackendRequest<User>(
    "/api/v1/auth/register",
    {
      method: "POST",
      body: { email, password, displayName },
    },
  );

  if (registered.status !== 201) {
    return problemFromBackend(registered.data, registered.status);
  }

  const login = await publicBackendRequest<LoginResponse>(
    "/api/v1/auth/login",
    {
      method: "POST",
      body: { email, password },
    },
  );

  if (login.status !== 200) {
    return NextResponse.json(
      {
        user: registered.data,
        autoLogin: false,
        message: "Tu cuenta fue creada. Inicia sesión para continuar.",
      },
      { status: 201, headers: { "cache-control": "no-store" } },
    );
  }

  const response = NextResponse.json(
    { user: login.data.user, autoLogin: true },
    { status: 201, headers: { "cache-control": "no-store" } },
  );
  response.cookies.set(
    sessionCookieOptions(login.data.accessToken, login.data.expiresAt),
  );
  return response;
}
