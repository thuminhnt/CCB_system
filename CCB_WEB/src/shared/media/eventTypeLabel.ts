type TranslateFn = (key: string) => string;

export function communityEventTypeLabel(t: TranslateFn, eventType: string): string {
  const key = `user_home.events.types.${eventType}`;
  const label = t(key);
  return label === key ? eventType : label;
}
