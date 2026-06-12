import type { Veteran } from "@/features/admin/veterans/veteran.types";

type ConnectionSuggestionCardMetaProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  veteran: Veteran;
};

function MetaRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <p className="truncate text-xs text-muted-foreground">
      <span className="font-medium text-brand-brown/70">{label}:</span> {value}
    </p>
  );
}

export function ConnectionSuggestionCardMeta({ t, veteran }: ConnectionSuggestionCardMetaProps) {
  const summary = veteran.serviceSummary;

  return (
    <div className="mt-1 space-y-0.5">
      <MetaRow label={t("connections.suggestions.card_unit")} value={summary?.unitsLabel} />
      <MetaRow label={t("connections.suggestions.card_region")} value={summary?.regionsLabel} />
      <MetaRow label={t("connections.suggestions.card_period")} value={summary?.periodsLabel} />
    </div>
  );
}
