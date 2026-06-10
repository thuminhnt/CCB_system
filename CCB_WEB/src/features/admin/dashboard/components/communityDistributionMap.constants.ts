import { Building2, CalendarDays, Users } from "lucide-react";
import type { ProvinceDistributionMetric } from "@/features/admin/dashboard/dashboard.types";

export const COMMUNITY_MAP_METRIC_OPTIONS: {
  id: ProvinceDistributionMetric;
  icon: typeof Users;
  labelKey: "metricHometown" | "metricUnit" | "metricEvents";
}[] = [
  { id: "hometown", icon: Users, labelKey: "metricHometown" },
  { id: "unit", icon: Building2, labelKey: "metricUnit" },
  { id: "events", icon: CalendarDays, labelKey: "metricEvents" },
];
