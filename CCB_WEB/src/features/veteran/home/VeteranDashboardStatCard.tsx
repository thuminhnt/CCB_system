import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/ui/card";
import { formatDashboardCount } from "@/features/veteran/home/veteranDashboardLabels";

type VeteranDashboardStatCardProps = {
  label: string;
  value: number;
  icon: ReactNode;
  hint?: string;
  to?: string;
};

export function VeteranDashboardStatCard({
  label,
  value,
  icon,
  hint,
  to,
}: VeteranDashboardStatCardProps) {
  const body = (
    <CardContent className="flex items-start gap-3 p-4">
      <div className="veteran-dashboard__stat-icon">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold tabular-nums">{formatDashboardCount(value)}</p>
        {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
      </div>
    </CardContent>
  );

  if (to) {
    return (
      <Link
        to={to}
        aria-label={label}
        className="veteran-dashboard__stat-link block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--uc-canvas-red)]"
      >
        <Card className="veteran-dashboard__stat veteran-dashboard__stat--link h-full transition-colors">
          {body}
        </Card>
      </Link>
    );
  }

  return <Card className="veteran-dashboard__stat">{body}</Card>;
}
