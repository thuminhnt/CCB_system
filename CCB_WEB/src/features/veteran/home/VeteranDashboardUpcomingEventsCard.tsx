import { Link } from "react-router-dom";
import { CalendarDays, MapPin } from "lucide-react";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { CardEmptyState, CardListScroll } from "@/shared/ui";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import type { useVeteranDashboardViewModel } from "@/features/veteran/home/useVeteranDashboardViewModel";

type VeteranDashboardUpcomingEventsCardProps = Pick<
  ReturnType<typeof useVeteranDashboardViewModel>,
  "t" | "locale" | "upcomingEvents" | "registrationStatusLabel" | "eventTypeLabel"
>;

export function VeteranDashboardUpcomingEventsCard({
  t,
  locale,
  upcomingEvents,
  registrationStatusLabel,
  eventTypeLabel,
}: VeteranDashboardUpcomingEventsCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex shrink-0 flex-row items-start justify-between gap-2 space-y-0">
        <div>
          <CardTitle className="text-base">{t("veteran_home.events_upcoming")}</CardTitle>
          <CardDescription>{t("veteran_home.events_upcoming_desc")}</CardDescription>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/veteran/registrations">{t("veteran_home.view_all_registrations")}</Link>
        </Button>
      </CardHeader>
      <CardContent className="min-h-0">
        {upcomingEvents.length === 0 ? (
          <CardEmptyState bordered={false} minHeightClass="min-h-28">
            {t("veteran_home.events_upcoming_empty")}
          </CardEmptyState>
        ) : (
          <CardListScroll>
            <ul className="space-y-3">
              {upcomingEvents.map((row) => (
                <li key={row.id} className="rounded-md border p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={`/events/${row.eventId}`}
                        className="font-medium text-brand-brown hover:underline"
                      >
                        {row.eventTitle}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {eventTypeLabel(row.eventType)}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                        <CalendarDays className="size-3.5 shrink-0" />
                        {formatLocaleDateTime(row.eventDate, locale)}
                      </p>
                      {row.location ? (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="size-3.5 shrink-0" />
                          {row.location}
                        </p>
                      ) : null}
                    </div>
                    <Badge variant="secondary">{registrationStatusLabel(row.status)}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          </CardListScroll>
        )}
      </CardContent>
    </Card>
  );
}
