import "server-only";

import { NextResponse } from "next/server";

export function problemResponse(
  status: number,
  code: string,
  detail: string,
  fieldErrors?: Record<string, string>,
): NextResponse {
  return NextResponse.json(
    {
      type: "about:blank",
      title: titleFor(status),
      status,
      code,
      detail,
      ...(fieldErrors ? { fieldErrors } : {}),
    },
    {
      status,
      headers: {
        "content-type": "application/problem+json",
        "cache-control": "no-store",
      },
    },
  );
}

export function problemFromBackend(
  data: unknown,
  status: number,
): NextResponse {
  const record =
    data && typeof data === "object" ? (data as Record<string, unknown>) : {};
  const code =
    typeof record.code === "string" ? record.code : `http_${status}`;
  const detail =
    typeof record.detail === "string"
      ? record.detail
      : "La operación no se pudo completar.";
  const fieldErrors =
    record.fieldErrors && typeof record.fieldErrors === "object"
      ? (record.fieldErrors as Record<string, string>)
      : undefined;
  return problemResponse(status, code, detail, fieldErrors);
}

export async function readJsonBody(
  request: Request,
): Promise<
  | { ok: true; body: Record<string, unknown> }
  | { ok: false; response: NextResponse }
> {
  try {
    const body = (await request.json()) as unknown;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return {
        ok: false,
        response: problemResponse(
          400,
          "invalid_json",
          "El cuerpo de la petición debe ser un objeto JSON.",
        ),
      };
    }
    return { ok: true, body: body as Record<string, unknown> };
  } catch {
    return {
      ok: false,
      response: problemResponse(
        400,
        "invalid_json",
        "No pudimos leer el cuerpo de la petición.",
      ),
    };
  }
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const host = request.headers.get("host");
    return Boolean(host && originUrl.host === host);
  } catch {
    return false;
  }
}

export function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function titleFor(status: number): string {
  if (status === 400) return "Bad Request";
  if (status === 401) return "Unauthorized";
  if (status === 403) return "Forbidden";
  if (status === 404) return "Not Found";
  if (status === 409) return "Conflict";
  if (status === 422) return "Unprocessable Entity";
  if (status === 503) return "Service Unavailable";
  return "Error";
}
