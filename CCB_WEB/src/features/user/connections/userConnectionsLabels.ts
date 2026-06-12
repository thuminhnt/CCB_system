type Translate = (key: string, params?: Record<string, string | number>) => string;

export function userConnectionTypeLabel(t: Translate, type: string): string {
  const key = `connections.type.${type}`;
  const label = t(key);
  return label === key ? type : label;
}

export function userConnectionStatusLabel(t: Translate, status: string): string {
  const key = `connections.status.${status}`;
  const label = t(key);
  return label === key ? status : label;
}
