import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import type { ChartCardProps } from "@/features/admin/dashboard/components/chart.types";
import { resolveChartColor } from "@/features/admin/dashboard/components/chartColors";
import { useI18n } from "@/i18n/I18nProvider";
import { useTheme } from "@/theme/ThemeProvider";

export function HorizontalBarChart({
  title,
  description,
  data,
  formatValue,
}: ChartCardProps) {
  const { t } = useI18n();
  const { resolvedTheme } = useTheme();
  const values = data.map((item) => item.value ?? 0);
  const maxValue = Math.max(1, ...values);
  const hasData = values.some((v) => v > 0);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </CardHeader>
      <CardContent>
        {hasData ? (
          <div className="flex flex-col gap-4">
            {data.map((item) => {
              const raw = item.value ?? 0;
              const widthPct = raw > 0 ? Math.max(4, (raw / maxValue) * 100) : 0;
              return (
                <div key={item.label} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-muted-foreground">{item.label}</span>
                    <span className="shrink-0 font-medium tabular-nums">
                      {item.value === null ? "—" : formatValue(raw)}
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-muted/40">
                    <div
                      className="h-full rounded-full transition-[width]"
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor: resolveChartColor(item.colorClass, resolvedTheme),
                      }}
                      title={`${item.label}: ${item.value === null ? "—" : formatValue(raw)}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
            {t("dashboard.charts.no_data")}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
