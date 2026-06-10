import { CommunityDistributionMap } from "@/features/admin/dashboard/components/CommunityDistributionMap";
import { useVeteransProvinceMap } from "@/features/public/veterans/useVeteransProvinceMap";
import type { SelectedProvince } from "@/features/admin/dashboard/dashboard.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleNumber } from "@/lib/formatLocaleDate";

type VeteransMapPanelProps = {
  onProvinceSelect?: (province: SelectedProvince) => void;
};

export function VeteransMapPanel({ onProvinceSelect }: VeteransMapPanelProps) {
  const { t, locale } = useI18n();
  const {
    metric,
    setMetric,
    distribution,
    selectedProvince,
    selectProvince,
    loading,
  } = useVeteransProvinceMap();

  const formatNumber = (value: number) => formatLocaleNumber(value, locale);

  const handleProvinceSelect = (province: SelectedProvince | null) => {
    selectProvince(province);
    if (province) onProvinceSelect?.(province);
  };

  return (
    <CommunityDistributionMap
      metric={metric}
      onMetricChange={setMetric}
      selectedProvince={selectedProvince}
      onProvinceSelect={handleProvinceSelect}
      distribution={distribution}
      loading={loading}
      formatNumber={formatNumber}
      labels={{
        title: t("dashboard.map.title"),
        description: t("dashboard.map.description"),
        metricHometown: t("dashboard.map.metric_hometown"),
        metricUnit: t("dashboard.map.metric_unit"),
        metricEvents: t("dashboard.map.metric_events"),
        sidebarTitle: t("dashboard.map.sidebar_title"),
        totalCount: t("dashboard.map.total_count"),
        topProvinces: t("dashboard.map.top_provinces"),
        noData: t("dashboard.map.no_data"),
        loading: t("common.loading"),
        legendLow: t("dashboard.map.legend_low"),
        legendHigh: t("dashboard.map.legend_high"),
        tooltipCount: t("dashboard.map.tooltip_count"),
        clickHint: t("public.veterans.map_click_hint"),
      }}
    />
  );
}
