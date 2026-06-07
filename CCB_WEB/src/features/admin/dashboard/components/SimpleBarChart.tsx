import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { cn } from "@/lib/utils";
import type { ChartItem } from "@/features/admin/dashboard/components/chart.types";

export type { ChartItem } from "@/features/admin/dashboard/components/chart.types";

type SimpleBarChartProps = {
  title: string;
  description?: string;
  data: ChartItem[];
  formatValue: (value: number) => string;
};

export function SimpleBarChart({
  title,
  description,
  data,
  formatValue,
}: SimpleBarChartProps) {
  const values = data.map((item) => item.value ?? 0);
  const maxValue = Math.max(1, ...values);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {data.map((item) => {
          const rawValue = item.value ?? 0;
          const width = Math.round((rawValue / maxValue) * 100);
          const displayValue =
            item.value === null ? "--" : formatValue(rawValue);
          return (
            <div key={item.label} className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{item.label}</span>
                <span className="font-medium">{displayValue}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted">
                <div
                  className={cn(
                    "h-2 rounded-full transition-[width]",
                    item.colorClass ?? "bg-primary"
                  )}
                  style={{ width: `${width}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
