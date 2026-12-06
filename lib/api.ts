import "server-only";

import { io } from "next/cache";
import { redirect } from "next/navigation";
import { BACKEND_URL } from "@/lib/config";
import { ApiError, BackendUnavailableError } from "@/lib/errors";
import { messageForCode } from "@/lib/messages";
import { readSessionToken } from "@/lib/session";

type Query = Record<string, string | number | boolean | null | undefined>;

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Query;
  headers?: HeadersInit;
  authenticated?: boolean;
}

interface RawResult {
  status: number;
  data: unknown;
}

function buildUrl(path: string, query?: Query): string {
  const url = new URL(`${BACKEND_URL}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function rawRequest(
  path: string,
  options: RequestOptions = {},
): Promise<RawResult> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (options.authenticated !== false) {
    const token = await readSessionToken();
    if (!token) redirect("/login");
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  // Mark the backend call as request-time. With Partial Prefetching, cookies can
  // resolve during a runtime prerender, and an uncached fetch after that point
  // must not be captured in a prerendered shell.
  await io();

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? "GET",
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store",
    });
  } catch {
    throw new BackendUnavailableError();
  }

  if (response.status === 204) {
    return { status: 204, data: null };
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }

  return { status: response.status, data };
}

function problemFrom(data: unknown, status: number): ApiError {
  const record =
    data && typeof data === "object" ? (data as Record<string, unknown>) : {};
  const code =
    typeof record.code === "string" ? record.code : `http_${status}`;
  const detail =
    typeof record.detail === "string"
      ? record.detail
      : messageForCode(code, `La petición falló con estado ${status}.`);
  const fieldErrors =
    record.fieldErrors && typeof record.fieldErrors === "object"
      ? (record.fieldErrors as Record<string, string>)
      : undefined;
  return new ApiError(status, code, detail, fieldErrors);
}

async function authenticatedRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<{ status: number; data: T }> {
  const result = await rawRequest(path, options);

  if (result.status === 401) {
    redirect("/api/auth/session-expired");
  }

  if (result.status < 200 || result.status >= 300) {
    throw problemFrom(result.data, result.status);
  }

  return { status: result.status, data: result.data as T };
}

export async function backendGet<T>(
  path: string,
  query?: Query,
): Promise<T> {
  const result = await authenticatedRequest<T>(path, { query });
  return result.data;
}

export async function backendPost<T>(path: string, body?: unknown): Promise<T> {
  const result = await authenticatedRequest<T>(path, {
    method: "POST",
    body,
  });
  return result.data;
}

export async function backendPatch<T>(
  path: string,
  body?: unknown,
): Promise<T> {
  const result = await authenticatedRequest<T>(path, {
    method: "PATCH",
    body,
  });
  return result.data;
}

export async function backendDelete(path: string): Promise<void> {
  await authenticatedRequest<null>(path, { method: "DELETE" });
}

export async function backendRequest<T>(
  path: string,
  options: RequestOptions,
): Promise<{ status: number; data: T }> {
  return authenticatedRequest<T>(path, options);
}

export async function publicBackendRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<{ status: number; data: T }> {
  const result = await rawRequest(path, { ...options, authenticated: false });
  return { status: result.status, data: result.data as T };
}

export { problemFrom };
