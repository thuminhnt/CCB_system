type TranslateFn = (key: string) => string;

export function articleStatusLabel(t: TranslateFn, status: string): string {
  const key = `articles.status.${status}`;
  const label = t(key);
  return label === key ? status : label;
}
