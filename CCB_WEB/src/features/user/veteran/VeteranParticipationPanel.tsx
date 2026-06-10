import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchVeteranParticipation } from "@/features/admin/veterans/veteransService";
import type { VeteranParticipation } from "@/features/admin/veterans/veteransService";
import { CardEmptyState } from "@/shared/ui";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";

type VeteranParticipationPanelProps = {
  veteranId: string;
  showHeader?: boolean;
};

export function VeteranParticipationPanel({
  veteranId,
  showHeader = true,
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

  const statusLabel = (status: string) => {
    const key = `event_registrations.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  return (
    <div className="flex flex-col gap-3">
      {showHeader ? (
        <div>
          <h3 className="text-sm font-semibold">{t("veteran_registrations.list_title")}</h3>
          <p className="text-xs text-muted-foreground">
            {t("veteran_registrations.list_description")}
          </p>
        </div>
      ) : null}
      {loading ? (
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      ) : items.length === 0 ? (
        <CardEmptyState>
          <p>{t("veteran_registrations.empty")}</p>
          <Button asChild variant="link" className="h-auto p-0">
            <Link to="/events">{t("veteran_registrations.browse_events")}</Link>
          </Button>
        </CardEmptyState>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((row) => (
            <li
              key={row.id}
              className="flex flex-wrap items-start justify-between gap-2 rounded-lg border bg-muted/20 px-3 py-2"
            >
              <div className="min-w-0">
                <Link
                  to={`/events/${row.eventId}`}
                  className="text-sm font-medium hover:underline"
                >
                  {row.eventTitle}
                </Link>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatLocaleDateTime(row.eventDate, locale)}
                  {row.location ? ` · ${row.location}` : ""}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("veteran_registrations.registered_at")}:{" "}
                  {formatLocaleDateTime(row.registeredAt, locale)}
                </p>
              </div>
              <Badge variant="secondary">{statusLabel(row.status)}</Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
