type TranslateFn = (key: string) => string;

/** Shared label for admin entity types (media library, audit logs, filters). */
export function adminEntityLabel(
  t: TranslateFn,
  entityType: string | null | undefined,
  options?: { unassignedLabel?: string }
): string {
  if (!entityType) {
    return options?.unassignedLabel ?? t("entity_types.unassigned");
  }
  const key = `entity_types.${entityType}`;
  const label = t(key);
  return label === key ? entityType : label;
}
