/** Entity types used in media attachments and audit logs. */
export const ADMIN_ENTITY_TYPE_VALUES = [
  "user",
  "veteran",
  "community_event",
  "community_appeal",
  "historical_event",
  "historical_figure",
  "article",
  "tag",
] as const;

export type AdminEntityType = (typeof ADMIN_ENTITY_TYPE_VALUES)[number];

/** Media can attach to these entities (not tags). */
export const MEDIA_ATTACHABLE_ENTITY_TYPES = ADMIN_ENTITY_TYPE_VALUES.filter(
  (value): value is Exclude<AdminEntityType, "tag"> => value !== "tag"
);

export const MEDIA_ENTITY_FILTER_VALUES = [
  ...MEDIA_ATTACHABLE_ENTITY_TYPES,
] as const;

export const AUDIT_ENTITY_FILTER_VALUES = [
  ...ADMIN_ENTITY_TYPE_VALUES,
] as const;
