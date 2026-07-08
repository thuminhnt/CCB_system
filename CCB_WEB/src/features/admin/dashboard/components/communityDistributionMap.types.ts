import type { ReactNode } from "react";
import type {
  ProvinceDistribution,
  ProvinceDistributionMetric,
  SelectedProvince,
} from "@/features/admin/dashboard/dashboard.types";

export type CommunityDistributionMapLabels = {
  title: string;
  description?: string;
  metricHometown: string;
  metricUnit: string;
  metricEvents: string;
  sidebarTitle: string;
  totalCount: string;
  topProvinces: string;
  noData: string;
  loading: string;
  legendLow: string;
  legendHigh: string;
  tooltipCount: string;
  clickHint: string;
};

export type CommunityDistributionMapProps = {
  metric: ProvinceDistributionMetric;
  onMetricChange: (metric: ProvinceDistributionMetric) => void;
  selectedProvince: SelectedProvince | null;
  onProvinceSelect: (province: SelectedProvince | null) => void;
  distribution: ProvinceDistribution | null;
  loading: boolean;
  formatNumber: (value: number) => string;
  labels: CommunityDistributionMapLabels;
  hideMetricSelector?: boolean;
  rightPanel?: ReactNode;
};
