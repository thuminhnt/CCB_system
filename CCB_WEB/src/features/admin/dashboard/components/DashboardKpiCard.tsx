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
      <CardContent className="flex items-start gap-3 p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-5" strokeWidth={1.75} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">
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
