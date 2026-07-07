import type { AuditLog } from "@/features/admin/audit-logs/auditLog.types";

type Translate = (key: string, params?: Record<string, string | number>) => string;

/** API path segments written by AuditLogMiddleware (`/api/{segment}/...`). */
export const AUDIT_MODULE_FILTER_VALUES = [
  "auth",
  "users",
  "veterans",
  "veteran-connections",
  "veteran-verification",
  "veteran-memories",
  "community-events",
  "community-appeals",
  "community-posts",
  "event-registrations",
  "notifications",
  "historical-events",
  "historical-figures",
  "historical-periods",
  "articles",
  "media",
  "tags",
  "regions",
  "military-units",
  "service-history",
] as const;

const SENSITIVE_DATA_KEYS = new Set([
  "password",
  "confirmpassword",
  "currentpassword",
  "newpassword",
  "token",
  "refreshtoken",
  "accesstoken",
]);

export function auditActionLabel(t: Translate, action: string): string {
  const key = `audit_logs.actions.${action}`;
  const label = t(key);
  return label === key ? action : label;
}

export function auditModuleLabel(t: Translate, entityType: string): string {
  const key = `audit_logs.modules.${entityType}`;
  const label = t(key);
  return label === key ? entityType : label;
}

export function auditActionVariant(action: string) {
  if (action === "delete") return "destructive" as const;
  if (action === "update") return "outline" as const;
  return "secondary" as const;
}

export function auditPerformerLabel(t: Translate, log: AuditLog): string {
  if (log.userName?.trim()) return log.userName;
  return t("audit_logs.system_user");
}

export function buildAuditLogHeadline(t: Translate, log: AuditLog): string {
  const actionKey = `audit_logs.headlines.${log.action}`;
  const headline = t(actionKey, { module: auditModuleLabel(t, log.entityType) });
  if (headline !== actionKey) return headline;
  return t("audit_logs.headlines.fallback", {
    action: auditActionLabel(t, log.action),
    module: auditModuleLabel(t, log.entityType),
  });
}

export function formatAuditIp(t: Translate, ip: string | null): string {
  if (!ip) return t("common.empty_dash");
  if (ip === "::1" || ip === "127.0.0.1") return t("audit_logs.ip_local");
  return ip;
}

export type AuditDataEntry = { label: string; value: string };

export function formatAuditDataEntries(
  t: Translate,
  raw: string | null
): AuditDataEntry[] {
  if (!raw?.trim()) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [{ label: t("audit_logs.data_fields.raw"), value: raw }];
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return [{ label: t("audit_logs.data_fields.raw"), value: raw }];
  }

  return Object.entries(parsed as Record<string, unknown>)
    .filter(([key]) => !SENSITIVE_DATA_KEYS.has(key.toLowerCase()))
    .map(([key, value]) => ({
      label: auditDataFieldLabel(t, key),
      value: formatAuditDataValue(value),
    }))
    .filter((entry) => entry.value.length > 0);
}

function auditDataFieldLabel(t: Translate, key: string): string {
  const normalized = key.replace(/([A-Z])/g, "_$1").toLowerCase();
  const candidates = [key, normalized, key.toLowerCase()];
  for (const candidate of candidates) {
    const labelKey = `audit_logs.data_fields.${candidate}`;
    const label = t(labelKey);
    if (label !== labelKey) return label;
  }
  return key;
}

function formatAuditDataValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
