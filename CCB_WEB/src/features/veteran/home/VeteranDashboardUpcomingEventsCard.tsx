import { Link } from "react-router-dom";
import { VeteranParticipationListItem } from "@/features/veteran/_shared/VeteranParticipationListItem";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { CardEmptyState, CardListScroll } from "@/shared/ui";
import type { useVeteranDashboardViewModel } from "@/features/veteran/home/useVeteranDashboardViewModel";

type VeteranDashboardUpcomingEventsCardProps = Pick<
  ReturnType<typeof useVeteranDashboardViewModel>,
  "t" | "locale" | "upcomingEvents"
>;

export function VeteranDashboardUpcomingEventsCard({
  t,
  locale,
  upcomingEvents,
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
                <VeteranParticipationListItem
                  key={row.id}
                  row={row}
                  t={t}
                  locale={locale}
                  showRegisteredAt={false}
                />
              ))}
            </ul>
          </CardListScroll>
        )}
      </CardContent>
    </Card>
  );
}
