import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchVeteranParticipation } from "@/features/admin/veterans/veteransService";
import type { VeteranParticipation } from "@/features/admin/veterans/veteransService";
import { VeteranParticipationListItem } from "@/features/veteran/_shared/VeteranParticipationListItem";
import { CardEmptyState, ContentLoadingState } from "@/shared/ui";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

type VeteranParticipationPanelProps = {
  veteranId: string;
  showHeader?: boolean;
  showRegisteredAt?: boolean;
};

function sortByEventDateDesc(items: VeteranParticipation[]) {
  return [...items].sort(
    (a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime()
  );
}

export function VeteranParticipationPanel({
  veteranId,
  showHeader = true,
  showRegisteredAt = true,
}: VeteranParticipationPanelProps) {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<VeteranParticipation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    async function loadParticipation() {
      try {
        const list = await fetchVeteranParticipation(veteranId);
        if (!cancelled) setItems(list);
      } catch (e: unknown) {
        if (!cancelled) {
          setItems([]);
          appToast.error(formatApiError(e, t, "veteran_registrations.load_failed"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadParticipation();
    return () => {
      cancelled = true;
    };
  }, [veteranId, t]);

  const sortedItems = useMemo(() => sortByEventDateDesc(items), [items]);

  return (
    <div className="flex w-full flex-col gap-4">
      {showHeader ? (
        <div>
          <h2 className="text-lg font-semibold text-foreground">{t("veteran_registrations.list_title")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("veteran_registrations.list_description")}</p>
        </div>
      ) : null}
      {loading ? (
        <ContentLoadingState variant="veteran-portal" className="min-h-28" />
      ) : sortedItems.length === 0 ? (
        <CardEmptyState bordered minHeightClass="min-h-40">
          <p className="text-muted-foreground">{t("veteran_registrations.empty")}</p>
          <Button asChild variant="outline" size="sm">
            <Link to="/events">{t("veteran_registrations.browse_events")}</Link>
          </Button>
        </CardEmptyState>
      ) : (
        <ul className="flex w-full flex-col gap-3">
          {sortedItems.map((row) => (
            <VeteranParticipationListItem
              key={row.id}
              row={row}
              t={t}
              locale={locale}
              showRegisteredAt={showRegisteredAt}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
