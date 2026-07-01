import type { ReactNode } from "react";
import { Card, CardContent } from "@/ui/card";
import { formatDashboardCount } from "@/features/veteran/home/veteranDashboardLabels";

type VeteranDashboardStatCardProps = {
  label: string;
  value: number;
  icon: ReactNode;
  hint?: string;
};

export function VeteranDashboardStatCard({
  label,
  value,
  icon,
  hint,
}: VeteranDashboardStatCardProps) {
  return (
    <Card className="veteran-dashboard__stat">
      <CardContent className="flex items-start gap-3 p-4">
        <div className="veteran-dashboard__stat-icon">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tabular-nums">{formatDashboardCount(value)}</p>
          {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
        </div>
      </CardContent>
    </Card>
  );
}
