import { notFound } from "next/navigation";
import { isUUID } from "@/lib/format";

/**
 * Route params that reach the backend as UUIDs. An invalid value is a missing
 * resource, not a backend error, so we render the 404 instead of asking the API
 * with a malformed identifier.
 */
export function requireUuid(value: string | undefined): string {
  if (!value || !isUUID(value)) notFound();
  return value;
}
