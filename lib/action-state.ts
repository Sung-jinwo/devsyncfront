import type { DuplicateWarning } from "@/lib/types";
import { ApiError, BackendUnavailableError } from "@/lib/errors";
import { messageForCode } from "@/lib/messages";

export interface FormState {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  duplicate?: DuplicateWarning;
  taskId?: string;
}

export const initialFormState: FormState = { ok: false };

export function successState(
  message?: string,
  extra?: Partial<Omit<FormState, "ok">>,
): FormState {
  return { ok: true, message, ...extra };
}

export function errorState(error: unknown): FormState {
  if (error instanceof ApiError) {
    return {
      ok: false,
      message: messageForCode(error.code, error.message),
      fieldErrors: error.fieldErrors,
    };
  }
  if (error instanceof BackendUnavailableError) {
    return {
      ok: false,
      message: messageForCode("backend_unavailable", error.message),
    };
  }
  return {
    ok: false,
    message: "Ocurrió un error inesperado. Inténtalo de nuevo.",
  };
}
