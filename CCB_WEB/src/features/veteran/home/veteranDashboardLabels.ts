type Translate = (key: string, params?: Record<string, string | number>) => string;

export function translateEnumLabel(t: Translate, keyPrefix: string, value: string): string {
  const key = `${keyPrefix}.${value}`;
  const label = t(key);
  return label === key ? value : label;
}

export function formatDashboardCount(value: number): string {
  return new Intl.NumberFormat().format(value);
}
