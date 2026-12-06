export interface ProblemFieldErrors {
  [field: string]: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: ProblemFieldErrors;

  constructor(
    status: number,
    code: string,
    detail: string,
    fieldErrors?: ProblemFieldErrors,
  ) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export class BackendUnavailableError extends Error {
  constructor(message = "No pudimos conectar con la API de DevSync.") {
    super(message);
    this.name = "BackendUnavailableError";
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
