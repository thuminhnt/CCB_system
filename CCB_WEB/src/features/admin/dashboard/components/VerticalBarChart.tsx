import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import type { ChartCardProps } from "@/features/admin/dashboard/components/chart.types";
import { resolveChartColor } from "@/features/admin/dashboard/components/chartColors";
import { useI18n } from "@/i18n/I18nProvider";
import { useTheme } from "@/theme/ThemeProvider";

const PLOT_HEIGHT_PX = 160;
const MIN_BAR_PX = 10;

export function VerticalBarChart({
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
          <div className="flex flex-col gap-3">
            <div
              className="flex items-end justify-between gap-2 border-b border-border pb-2"
              style={{ height: PLOT_HEIGHT_PX }}
            >
              {data.map((item) => {
                const raw = item.value ?? 0;
                const barHeight =
                  raw > 0
                    ? Math.max(MIN_BAR_PX, Math.round((raw / maxValue) * PLOT_HEIGHT_PX))
                    : 0;
                return (
                  <div
                    key={item.label}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                  >
                    <span className="text-xs font-medium tabular-nums text-muted-foreground">
                      {item.value === null ? "—" : formatValue(raw)}
                    </span>
                    <div
                      className="w-full max-w-12 rounded-t-md transition-[height]"
                      style={{
                        height: barHeight,
                        backgroundColor: resolveChartColor(item.colorClass, resolvedTheme),
                      }}
                      title={`${item.label}: ${item.value === null ? "—" : formatValue(raw)}`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between gap-2">
              {data.map((item) => (
                <span
                  key={item.label}
                  className="min-w-0 flex-1 text-center text-[11px] leading-tight text-muted-foreground"
                >
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex h-52 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
            {t("dashboard.charts.no_data")}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
