import type { ProvinceDistributionMetric } from "@/features/admin/dashboard/dashboard.types";
import type { ProvinceDetailPanelLabels } from "@/features/admin/dashboard/components/provinceDetailPanel.types";

export function formatProvinceYearRange(start: number, end: number | null): string {
  return end ? `${start} – ${end}` : `${start}`;
}

export function provinceEventStatusLabel(
  status: string,
  labels: ProvinceDetailPanelLabels
): string {
  switch (status) {
    case "ongoing":
      return labels.statusOngoing;
    case "completed":
      return labels.statusCompleted;
    case "cancelled":
      return labels.statusCancelled;
    default:
      return labels.statusUpcoming;
  }
}

export function provinceEventStatusClass(status: string): string {
  switch (status) {
    case "ongoing":
      return "bg-primary/15 text-primary";
    case "completed":
      return "bg-success/15 text-success";
    case "cancelled":
      return "bg-destructive/15 text-destructive";
    default:
      return "bg-accent/30 text-accent-foreground";
  }
}

export function provinceDetailPanelTitle(
  metric: ProvinceDistributionMetric,
  labels: ProvinceDetailPanelLabels
): string {
  switch (metric) {
    case "unit":
      return labels.titleUnit;
    case "events":
      return labels.titleEvents;
    default:
      return labels.titleHometown;
  }
}
