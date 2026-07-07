type TranslateFn = (key: string) => string;

export function communityEventTypeLabel(t: TranslateFn, type: string): string {
  const key = `community_events.types.${type}`;
  const label = t(key);
  return label === key ? type : label;
}

export function communityEventStatusLabel(t: TranslateFn, status: string): string {
  const key = `community_events.status.${status}`;
  const label = t(key);
  return label === key ? status : label;
}

export function communityEventStatusVariant(status: string) {
  if (status === "ongoing") return "default" as const;
  if (status === "upcoming") return "secondary" as const;
  if (status === "cancelled") return "destructive" as const;
  return "outline" as const;
}
