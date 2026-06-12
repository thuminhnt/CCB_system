import { Link } from "react-router-dom";
import { CalendarDays, Clock, MapPin, Tag } from "lucide-react";
import type { VeteranParticipation } from "@/features/admin/veterans/veteransService";
import { translateEnumLabel } from "@/features/veteran/home/veteranDashboardLabels";
import { communityEventTypeLabel } from "@/shared/media/eventTypeLabel";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import type { useI18n } from "@/i18n/I18nProvider";

type VeteranParticipationListItemProps = {
  row: VeteranParticipation;
  t: ReturnType<typeof useI18n>["t"];
  locale: ReturnType<typeof useI18n>["locale"];
  showRegisteredAt?: boolean;
};

export function VeteranParticipationListItem({
  row,
  t,
  locale,
  showRegisteredAt = true,
}: VeteranParticipationListItemProps) {
  const eventType = communityEventTypeLabel(t, row.eventType);

  return (
    <li className="rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/events/${row.eventId}`}
              className="text-base font-semibold text-foreground hover:text-primary hover:underline"
            >
              {row.eventTitle}
            </Link>
            <Badge variant="outline" className="font-normal">
              {translateEnumLabel(t, "event_registrations.status", row.status)}
            </Badge>
          </div>

          <dl className="grid gap-1.5 sm:grid-cols-2">
            <div className="flex items-start gap-2 text-sm">
              <Tag className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">{t("veteran_registrations.event_type")}</dt>
                <dd className="text-foreground">{eventType}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <CalendarDays className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">{t("veteran_registrations.event_date")}</dt>
                <dd className="text-foreground">{formatLocaleDateTime(row.eventDate, locale)}</dd>
              </div>
            </div>
            {row.location ? (
              <div className="flex items-start gap-2 text-sm sm:col-span-2">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{t("veteran_registrations.location")}</dt>
                  <dd className="text-foreground">{row.location}</dd>
                </div>
              </div>
            ) : null}
            {showRegisteredAt ? (
              <div className="flex items-start gap-2 text-sm sm:col-span-2">
                <Clock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{t("veteran_registrations.registered_at")}</dt>
                  <dd className="text-foreground">{formatLocaleDateTime(row.registeredAt, locale)}</dd>
                </div>
              </div>
            ) : null}
          </dl>
        </div>

        <Button asChild variant="outline" size="sm" className="shrink-0">
          <Link to={`/events/${row.eventId}`}>{t("veteran_registrations.view_event")}</Link>
        </Button>
      </div>
    </li>
  );
}
