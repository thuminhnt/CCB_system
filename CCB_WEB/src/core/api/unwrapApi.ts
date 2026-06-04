import type { ApiResponse } from "@/core/api/api.types";

type ApiFailError = Error & { messageKey?: string };

export function unwrapApi<T>(res: ApiResponse<T>): T {
  if (!res.success || res.data === undefined) {
    const messageKey = res.messageKey ?? res.error?.messageKey;
    const err = new Error(
      messageKey ?? res.message ?? res.error?.message ?? "common.request_failed"
    ) as ApiFailError;
    if (messageKey) err.messageKey = messageKey;
    throw err;
  }
  return res.data;
}
