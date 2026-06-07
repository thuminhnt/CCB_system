type TranslateFn = (key: string) => string;

export function historicalEventStatusLabel(t: TranslateFn, status: string): string {
  const key = `historical_events.status.${status}`;
  const label = t(key);
  return label === key ? status : label;
}
