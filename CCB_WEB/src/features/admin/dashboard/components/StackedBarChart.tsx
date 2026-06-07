import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { ChartLegend } from "@/features/admin/dashboard/components/ChartLegend";
import type { ChartCardProps } from "@/features/admin/dashboard/components/chart.types";
import { resolveChartColor } from "@/features/admin/dashboard/components/chartColors";
import { useI18n } from "@/i18n/I18nProvider";
import { useTheme } from "@/theme/ThemeProvider";

export function StackedBarChart({
  title,
  description,
  data,
  formatValue,
}: ChartCardProps) {
  const { t } = useI18n();
  const { resolvedTheme } = useTheme();
  const total = data.reduce((sum, item) => sum + (item.value ?? 0), 0);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {total > 0 ? (
          <>
            <div className="flex h-10 w-full overflow-hidden rounded-md ring-1 ring-border/60">
              {data.map((item) => {
                const raw = item.value ?? 0;
                if (raw <= 0) return null;
                const width = (raw / total) * 100;
                return (
                  <div
                    key={item.label}
                    className="h-full min-w-[2px] transition-[width]"
                    style={{
                      width: `${width}%`,
                      backgroundColor: resolveChartColor(item.colorClass, resolvedTheme),
                    }}
                    title={`${item.label}: ${formatValue(raw)}`}
                  />
                );
              })}
            </div>
            <p className="text-sm text-muted-foreground">
              {t("dashboard.charts.stacked_total", { count: formatValue(total) })}
            </p>
          </>
        ) : (
          <div className="flex h-10 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
            {t("dashboard.charts.no_data")}
          </div>
        )}
        <ChartLegend items={data} formatValue={formatValue} />
      </CardContent>
    </Card>
  );
}
