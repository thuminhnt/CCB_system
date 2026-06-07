import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { ChartLegend } from "@/features/admin/dashboard/components/ChartLegend";
import type { ChartCardProps } from "@/features/admin/dashboard/components/chart.types";
import { resolveChartColor } from "@/features/admin/dashboard/components/chartColors";
import { useI18n } from "@/i18n/I18nProvider";
import { useTheme } from "@/theme/ThemeProvider";

type DonutChartProps = ChartCardProps & {
  centerLabel?: string;
  centerValue?: number | null;
};

function buildConicGradient(
  data: ChartCardProps["data"],
  theme: ReturnType<typeof useTheme>["resolvedTheme"]
): string | null {
  const segments = data.filter((item) => (item.value ?? 0) > 0);
  const total = segments.reduce((sum, item) => sum + (item.value ?? 0), 0);
  if (total <= 0) return null;

  let cursor = 0;
  const stops = segments.map((item) => {
    const pct = ((item.value ?? 0) / total) * 100;
    const start = cursor;
    cursor += pct;
    return `${resolveChartColor(item.colorClass, theme)} ${start}% ${cursor}%`;
  });
  return stops.join(", ");
}

export function DonutChart({
  title,
  description,
  data,
  formatValue,
  centerLabel,
  centerValue,
}: DonutChartProps) {
  const { t } = useI18n();
  const { resolvedTheme } = useTheme();
  const gradient = buildConicGradient(data, resolvedTheme);
  const total = data.reduce((sum, item) => sum + (item.value ?? 0), 0);
  const centerDisplay =
    centerValue !== undefined && centerValue !== null
      ? formatValue(centerValue)
      : total > 0
        ? formatValue(total)
        : "—";

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="relative mx-auto flex size-36 shrink-0 items-center justify-center sm:mx-0">
          {gradient ? (
            <>
              <div
                className="size-full rounded-full"
                style={{ background: `conic-gradient(${gradient})` }}
                role="img"
                aria-label={title}
              />
              <div className="absolute inset-5 flex flex-col items-center justify-center rounded-full bg-card text-center">
                <span className="text-xs text-muted-foreground">
                  {centerLabel ?? t("dashboard.charts.center_total")}
                </span>
                <span className="text-lg font-semibold tabular-nums">{centerDisplay}</span>
              </div>
            </>
          ) : (
            <div className="flex size-full items-center justify-center rounded-full border border-dashed text-sm text-muted-foreground">
              {t("dashboard.charts.no_data")}
            </div>
          )}
        </div>
        <ChartLegend items={data} formatValue={formatValue} className="flex-1" />
      </CardContent>
    </Card>
  );
}
