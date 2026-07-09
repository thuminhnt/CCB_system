import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/ui/card";
import { cn } from "@/lib/utils";

type DashboardKpiCardProps = {
  label: string;
  value: number | null;
  formatValue: (value: number) => string;
  icon: LucideIcon;
  href?: string;
};

export function DashboardKpiCard({
  label,
  value,
  formatValue,
  icon: Icon,
  href,
}: DashboardKpiCardProps) {
  const displayValue = value === null ? "--" : formatValue(value);

  const content = (
    <Card
      className={cn(
        "gap-0 border-border/80 shadow-sm transition-shadow",
        href && "hover:border-primary/30 hover:shadow-md"
      )}
    >
      <CardContent className="flex items-center gap-2 p-2.5 lg:p-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="size-4" strokeWidth={1.75} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[0.6875rem] leading-tight font-medium text-muted-foreground lg:text-xs">
            {label}
          </p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums tracking-tight lg:text-xl">
            {displayValue}
          </p>
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link to={href} className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {content}
      </Link>
    );
  }

  return content;
}
