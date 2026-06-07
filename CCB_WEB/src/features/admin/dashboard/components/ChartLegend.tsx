import type { ChartItem } from "@/features/admin/dashboard/components/chart.types";
import { resolveChartColor } from "@/features/admin/dashboard/components/chartColors";
import { cn } from "@/lib/utils";
import { useTheme } from "@/theme/ThemeProvider";

type ChartLegendProps = {
  items: ChartItem[];
  formatValue: (value: number) => string;
  className?: string;
};

export function ChartLegend({ items, formatValue, className }: ChartLegendProps) {
  const { resolvedTheme } = useTheme();

  return (
    <ul className={cn("flex flex-col gap-2", className)}>
      {items.map((item) => {
        const display =
          item.value === null ? "—" : formatValue(Math.max(0, item.value));
        return (
          <li key={item.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: resolveChartColor(item.colorClass, resolvedTheme) }}
                aria-hidden
              />
              <span className="truncate">{item.label}</span>
            </span>
            <span className="shrink-0 font-medium tabular-nums">{display}</span>
          </li>
        );
      })}
    </ul>
  );
}
