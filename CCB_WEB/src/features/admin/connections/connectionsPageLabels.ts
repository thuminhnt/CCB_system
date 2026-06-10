type Translate = (key: string, params?: Record<string, string | number>) => string;

export function connectionStatusLabel(t: Translate, status: string): string {
  const key = `connections.status.${status}`;
  const label = t(key);
  return label === key ? status : label;
}

export function connectionTypeLabel(t: Translate, type: string): string {
  const key = `connections.type.${type}`;
  const label = t(key);
  return label === key ? type : label;
}

export function connectionStatusVariant(status: string) {
  if (status === "accepted") return "default" as const;
  if (status === "rejected") return "destructive" as const;
  return "secondary" as const;
}
