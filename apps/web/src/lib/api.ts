import type { ApiErrorResponse, ApiSuccessResponse, ErrorCode } from "@eventra/shared";

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: ErrorCode | string;
  public readonly details?: unknown;

  constructor(status: number, code: ErrorCode | string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
    signal?: AbortSignal;
  } = {},
): Promise<ApiSuccessResponse<T>> {
  const method = options.method ?? "GET";
  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Requested-With": "Eventra",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(path, {
    method,
    credentials: "include",
    headers,
    signal: options.signal,
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    if (!response.ok) {
      throw new ApiClientError(
        response.status,
        "INTERNAL_ERROR",
        `Request failed with status ${response.status}.`,
      );
    }
    throw new ApiClientError(500, "INTERNAL_ERROR", "Unexpected non-JSON response from server.");
  }

  const payload = (await response.json()) as ApiSuccessResponse<T> | ApiErrorResponse;
  if (!response.ok || !payload.success) {
    const err = (payload as ApiErrorResponse).error;
    throw new ApiClientError(
      response.status,
      err?.code ?? "INTERNAL_ERROR",
      err?.message ?? "An unexpected error occurred.",
      err?.details,
    );
  }

  return payload;
}
