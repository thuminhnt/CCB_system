import { CONNECTION_STATUSES } from "@/features/admin/connections/connection.types";
import type { VeteranConnection } from "@/features/admin/connections/connection.types";
import type { ChartItem } from "@/features/admin/dashboard/components/chart.types";
import type { VeteranParticipation } from "@/features/admin/veterans/veteransService";

const CONNECTION_CHART_COLORS = ["chart-gold", "chart-teal", "chart-bronze"] as const;
const REGISTRATION_CHART_COLORS = ["chart-teal", "chart-gold", "chart-bronze"] as const;
const TYPE_CHART_COLORS = ["chart-teal", "chart-gold", "chart-bronze"] as const;

export function countByStatus(
  items: { status: string }[],
  statuses: readonly string[]
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const status of statuses) {
    counts[status] = 0;
  }
  for (const item of items) {
    if (item.status in counts) {
      counts[item.status] += 1;
    }
  }
  return counts;
}

export function buildConnectionStatusChart(
  connections: VeteranConnection[],
  labelForStatus: (status: string) => string
): ChartItem[] {
  const counts = countByStatus(connections, CONNECTION_STATUSES);
  return CONNECTION_STATUSES.map((status, index) => ({
    label: labelForStatus(status),
    value: counts[status],
    colorClass: CONNECTION_CHART_COLORS[index],
  }));
}

export function buildRegistrationStatusChart(
  items: VeteranParticipation[],
  labelForStatus: (status: string) => string
): ChartItem[] {
  const statuses = ["registered", "attended", "cancelled"] as const;
  const counts = countByStatus(items, statuses);
  return statuses.map((status, index) => ({
    label: labelForStatus(status),
    value: counts[status],
    colorClass: REGISTRATION_CHART_COLORS[index],
  }));
}

export function buildConnectionTypeChart(
  connections: VeteranConnection[],
  labelForType: (type: string) => string
): ChartItem[] {
  const types = ["unit", "region", "period"] as const;
  const counts: Record<string, number> = { unit: 0, region: 0, period: 0 };
  for (const row of connections) {
    if (row.status !== "accepted") continue;
    if (row.connectionType in counts) {
      counts[row.connectionType] += 1;
    }
  }
  return types.map((type, index) => ({
    label: labelForType(type),
    value: counts[type],
    colorClass: TYPE_CHART_COLORS[index],
  }));
}

export function countPendingIncoming(
  connections: VeteranConnection[],
  veteranId: string
): number {
  return connections.filter(
    (row) => row.veteranId2 === veteranId && row.status === "pending"
  ).length;
}

export function getRecentConnections(
  connections: VeteranConnection[],
  limit = 5
): VeteranConnection[] {
  return [...connections]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

export function getUpcomingEvents(
  items: VeteranParticipation[],
  limit = 5
): VeteranParticipation[] {
  const now = Date.now();
  return items
    .filter(
      (row) => row.status !== "cancelled" && new Date(row.eventDate).getTime() >= now
    )
    .sort(
      (a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
    )
    .slice(0, limit);
}
