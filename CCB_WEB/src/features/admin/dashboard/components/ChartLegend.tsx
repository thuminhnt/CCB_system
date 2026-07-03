import { Link } from "react-router-dom";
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
        const labelNode = (
          <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: resolveChartColor(item.colorClass, resolvedTheme) }}
              aria-hidden
            />
            <span className="truncate">{item.label}</span>
          </span>
        );

        return (
          <li key={item.label} className="flex items-center justify-between gap-3 text-sm">
            {item.href ? (
              <Link
                to={item.href}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {labelNode}
              </Link>
            ) : (
              labelNode
            )}
            <span className="shrink-0 font-medium tabular-nums">{display}</span>
          </li>
        );
      })}
    </ul>
  );
}
