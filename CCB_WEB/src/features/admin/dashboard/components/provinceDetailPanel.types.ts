import type { ProvinceDetailFilters } from "@/features/admin/dashboard/useDashboardCommunity";
import type {
  ProvinceDetail,
  ProvinceDistributionMetric,
  SelectedProvince,
} from "@/features/admin/dashboard/dashboard.types";

export type ProvinceDetailPanelLabels = {
  titleHometown: string;
  titleUnit: string;
  titleEvents: string;
  description: string;
  selectProvince: string;
  empty: string;
  loading: string;
  totalRecords: string;
  filterName: string;
  filterNamePlaceholder: string;
  filterUnit: string;
  filterStatus: string;
  filterEventDate: string;
  filterEventDatePlaceholder: string;
  hometown: string;
  unit: string;
  region: string;
  period: string;
  years: string;
  role: string;
  eventDate: string;
  location: string;
  participants: string;
  statusUpcoming: string;
  statusOngoing: string;
  statusCompleted: string;
  statusCancelled: string;
  all: string;
};

export type ProvinceDetailPanelProps = {
  metric: ProvinceDistributionMetric;
  selectedProvince: SelectedProvince | null;
  detail: ProvinceDetail | null;
  filters: ProvinceDetailFilters;
  onFiltersChange: (patch: Partial<ProvinceDetailFilters>) => void;
  loading: boolean;
  locale: string;
  formatNumber: (value: number) => string;
  labels: ProvinceDetailPanelLabels;
};
