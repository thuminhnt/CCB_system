import axios from "axios";
import { API_BASE_URL } from "@/config";
import { getToastTranslator } from "@/lib/toastI18n";

type TranslateFn = (key: string, params?: Record<string, string | number>) => string;

type ApiErrorBody = {
  message?: string;
  messageKey?: string;
  error?: { message?: string; messageKey?: string; code?: string };
  errors?: string[] | Record<string, string[]>;
  validationErrors?: Array<{
    field?: string;
    message?: string;
    messageKey?: string;
  }>;
};

type ErrorWithMessageKey = Error & { messageKey?: string };

const CREATE_USER_FIELDS = new Set([
  "fullName",
  "email",
  "password",
  "confirmPassword",
  "role",
]);

function normalizeFormField(apiField: string): string | null {
  if (!apiField) return null;
  const camel =
    apiField.length > 0
      ? apiField.charAt(0).toLowerCase() + apiField.slice(1)
      : apiField;
  if (CREATE_USER_FIELDS.has(camel)) return camel;
  if (CREATE_USER_FIELDS.has(apiField)) return apiField;
  return camel;
}

function resolveTranslator(t?: TranslateFn): TranslateFn {
  return t ?? getToastTranslator() ?? ((key) => key);
}

export function localizeMessageKey(messageKey: string, t: TranslateFn): string {
  const localized = t(messageKey);
  if (localized !== messageKey) return localized;
  return messageKey;
}

function getApiErrorBody(error: unknown): ApiErrorBody | null {
  if (!axios.isAxiosError(error) || !error.response) return null;
  return error.response.data as ApiErrorBody;
}

function localizeFromBody(data: ApiErrorBody, t: TranslateFn): string | null {
  const keys = [
    data.messageKey,
    data.error?.messageKey,
  ].filter((k): k is string => !!k);

  for (const key of keys) {
    const localized = localizeMessageKey(key, t);
    if (localized !== key) return localized;
  }
  return null;
}

/** Maps API validation to form field keys (e.g. password → localized text). */
export function parseApiFieldErrors(
  error: unknown,
  t?: TranslateFn
): Record<string, string> {
  const tr = resolveTranslator(t);
  const data = getApiErrorBody(error);
  if (!data) return {};

  const out: Record<string, string> = {};

  if (data.validationErrors?.length) {
    for (const ve of data.validationErrors) {
      const field = ve.field ? normalizeFormField(ve.field) : null;
      if (!field) continue;
      const msg = ve.messageKey
        ? localizeMessageKey(ve.messageKey, tr)
        : (ve.message ?? "");
      if (msg) out[field] = msg;
    }
  }

  if (data.errors && !Array.isArray(data.errors)) {
    for (const [apiField, keys] of Object.entries(data.errors)) {
      const field = normalizeFormField(apiField);
      if (!field || !keys?.length) continue;
      out[field] = localizeMessageKey(keys[0], tr);
    }
  }

  const topKey = data.messageKey ?? data.error?.messageKey;
  if (topKey === "auth.email_already_used") {
    out.email = localizeMessageKey(topKey, tr);
  }
  if (topKey === "auth.national_id_already_used") {
    out.nationalId = localizeMessageKey(topKey, tr);
  }

  return out;
}

/** Lỗi đổi mật khẩu — map INVALID_CREDENTIALS → ô mật khẩu hiện tại (không toast). */
export function parseChangePasswordFieldErrors(
  error: unknown,
  t?: TranslateFn
): Record<string, string> {
  const tr = resolveTranslator(t);
  const out = parseApiFieldErrors(error, tr);
  if (out.currentPassword) return out;

  const data = getApiErrorBody(error);
  const topKey = data?.messageKey ?? data?.error?.messageKey;
  const code = data?.error?.code;

  if (topKey === "auth.invalid_credentials" || code === "INVALID_CREDENTIALS") {
    out.currentPassword = localizeMessageKey("auth.current_password_incorrect", tr);
  }

  return out;
}

export function formatApiError(
  error: unknown,
  fallbackKeyOrT: TranslateFn | string = "common.request_failed",
  maybeFallbackKey?: string
): string {
  let t: TranslateFn;
  let fallbackKey: string;
  if (typeof fallbackKeyOrT === "function") {
    t = fallbackKeyOrT;
    fallbackKey = maybeFallbackKey ?? "common.request_failed";
  } else {
    fallbackKey = fallbackKeyOrT;
    t = resolveTranslator();
  }

  const errWithKey = error as ErrorWithMessageKey;
  if (errWithKey?.messageKey) {
    const localized = localizeMessageKey(errWithKey.messageKey, t);
    if (localized !== errWithKey.messageKey) return localized;
  }
  if (error instanceof Error && error.message.includes(".")) {
    const localized = localizeMessageKey(error.message, t);
    if (localized !== error.message) return localized;
  }

  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return t("common.api_unreachable", { url: API_BASE_URL });
    }
    const data = getApiErrorBody(error);
    const fieldErrors = data ? parseApiFieldErrors(error, t) : {};
    const fieldMsgs = Object.values(fieldErrors);
    if (fieldMsgs.length) return fieldMsgs.join(" ");

    if (data) {
      const fromKey = localizeFromBody(data, t);
      if (fromKey) return fromKey;
    }

    if (data?.validationErrors?.length) {
      const parts = data.validationErrors.map((ve) => {
        if (ve.messageKey) return localizeMessageKey(ve.messageKey, t);
        return ve.message ?? "";
      });
      const joined = parts.filter(Boolean).join(" ");
      if (joined) return joined;
    }
    if (data?.errors) {
      if (Array.isArray(data.errors)) {
        const parts = data.errors.map((key) => localizeMessageKey(key, t));
        const joined = parts.filter(Boolean).join(" ");
        if (joined) return joined;
      } else {
        const parts = Object.values(data.errors)
          .flat()
          .map((key) => localizeMessageKey(key, t));
        const joined = parts.filter(Boolean).join(" ");
        if (joined) return joined;
      }
    }
  }

  if (error instanceof Error && error.message) {
    const localized = localizeMessageKey(error.message, t);
    if (localized !== error.message) return localized;
  }

  return t(fallbackKey);
}
