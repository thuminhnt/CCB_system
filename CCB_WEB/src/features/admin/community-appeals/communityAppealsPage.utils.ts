type TranslateFn = (key: string) => string;

export function communityAppealStatusLabel(t: TranslateFn, status: string): string {
  const key = `community_appeals.status.${status}`;
  const label = t(key);
  return label === key ? status : label;
}

export function communityAppealTypeLabel(t: TranslateFn, appealType: string): string {
  const key = `community_appeals.types.${appealType}`;
  const label = t(key);
  return label === key ? appealType : label;
}
