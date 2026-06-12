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
import { communityEventTypeLabel } from "@/shared/media/eventTypeLabel";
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
          <h3 className="uc-portal__section-kicker">{t("veteran_registrations.list_title")}</h3>
          <p className="mt-1 text-sm text-[var(--uc-canvas-ink-muted)]">
            {t("veteran_registrations.list_description")}
          </p>
        </div>
      ) : null}
      {loading ? (
        <div className="uc-portal-empty min-h-28">{t("common.loading")}</div>
      ) : items.length === 0 ? (
        <CardEmptyState bordered={false} minHeightClass="min-h-28">
          <p>{t("veteran_registrations.empty")}</p>
          <Button asChild variant="link" className="h-auto p-0 text-[var(--uc-canvas-red)]">
            <Link to="/events">{t("veteran_registrations.browse_events")}</Link>
          </Button>
        </CardEmptyState>
      ) : (
        <ul className="uc-portal-media-list">
          {items.map((row) => (
            <li key={row.id} className="uc-portal-media-row items-start">
              <div className="min-w-0 flex-1">
                <Link
                  to={`/events/${row.eventId}`}
                  className="font-serif text-base font-semibold text-[var(--uc-canvas-ink)] hover:text-[var(--uc-canvas-red)]"
                >
                  {row.eventTitle}
                </Link>
                <p className="mt-0.5 text-xs text-[var(--uc-canvas-ink-muted)]">
                  {communityEventTypeLabel(t, row.eventType)}
                  {" · "}
                  {formatLocaleDateTime(row.eventDate, locale)}
                  {row.location ? ` · ${row.location}` : ""}
                </p>
                <p className="text-xs text-[var(--uc-canvas-ink-muted)]">
                  {t("veteran_registrations.registered_at")}:{" "}
                  {formatLocaleDateTime(row.registeredAt, locale)}
                </p>
              </div>
              <Badge
                variant="outline"
                className="shrink-0 border-[var(--uc-canvas-line-gold)] bg-[color-mix(in_srgb,var(--story-gold)_18%,var(--uc-canvas-paper))]"
              >
                {statusLabel(row.status)}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
