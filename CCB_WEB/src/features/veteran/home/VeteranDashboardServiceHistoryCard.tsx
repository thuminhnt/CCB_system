import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { CardEmptyState, CardListScroll } from "@/shared/ui";
import type { useVeteranDashboardViewModel } from "@/features/veteran/home/useVeteranDashboardViewModel";

type VeteranDashboardServiceHistoryCardProps = Pick<
  ReturnType<typeof useVeteranDashboardViewModel>,
  "t" | "serviceHistory"
>;

export function VeteranDashboardServiceHistoryCard({
  t,
  serviceHistory,
}: VeteranDashboardServiceHistoryCardProps) {
  return (
    <Card className="flex flex-col" data-reveal>
      <CardHeader className="shrink-0">
        <CardTitle className="text-base">{t("public.veterans.service_history")}</CardTitle>
        <CardDescription>{t("veteran_home.service_history_desc")}</CardDescription>
      </CardHeader>
      <CardContent className="min-h-0">
        {serviceHistory.length === 0 ? (
          <CardEmptyState bordered={false} minHeightClass="min-h-28">
            {t("veteran_home.service_history_empty")}
          </CardEmptyState>
        ) : (
          <CardListScroll>
            <ul className="space-y-3">
              {serviceHistory.map((row) => (
                <li key={row.id} className="rounded-md border p-3">
                  <p className="font-medium">
                    {row.unitName ?? t("public.veterans.unknown_unit")}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {row.startYear}
                    {row.endYear ? ` — ${row.endYear}` : ""}
                    {row.regionName ? ` · ${row.regionName}` : ""}
                    {row.periodName ? ` · ${row.periodName}` : ""}
                  </p>
                  {row.roleTitle ? (
                    <p className="mt-1 text-sm text-muted-foreground">{row.roleTitle}</p>
                  ) : null}
                  {row.note ? (
                    <p className="mt-2 whitespace-pre-wrap text-xs text-muted-foreground border-t pt-2 border-dashed">
                      {row.note}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </CardListScroll>
        )}
      </CardContent>
    </Card>
  );
}
