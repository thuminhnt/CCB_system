import { CommunityDistributionMap } from "@/features/admin/dashboard/components/CommunityDistributionMap";
import { VeteransMapProvinceList } from "@/features/public/veterans/VeteransMapProvinceList";
import { useVeteransProvinceMap } from "@/features/public/veterans/useVeteransProvinceMap";
import type { SelectedProvince } from "@/features/admin/dashboard/dashboard.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleNumber } from "@/lib/formatLocaleDate";

export function VeteransMapPanel() {
  const { t, locale } = useI18n();
  const map = useVeteransProvinceMap();

  const formatNumber = (value: number) => formatLocaleNumber(value, locale);

  const handleProvinceSelect = (province: SelectedProvince | null) => {
    map.selectProvince(province);
  };

  return (
    <CommunityDistributionMap
      metric="hometown"
      onMetricChange={() => undefined}
      selectedProvince={map.selectedProvince}
      onProvinceSelect={handleProvinceSelect}
      distribution={map.distribution}
      loading={map.loadingDistribution}
      formatNumber={formatNumber}
      hideMetricSelector
      rightPanel={
        map.selectedProvince ? (
          <VeteransMapProvinceList
            provinceName={map.selectedProvince.regionName}
            veterans={map.provinceVeterans}
            total={map.provinceTotal}
            page={map.provincePage}
            totalPages={map.provinceTotalPages}
            loading={map.loadingProvinceVeterans}
            searchInput={map.searchInput}
            onSearchInputChange={map.setSearchInput}
            onSearchSubmit={map.handleSearchSubmit}
            onPageChange={map.goToPage}
            labels={{
              title: t("public.veterans.map_province_title"),
              battlefield: t("public.veterans.map_battlefield"),
              empty: t("public.veterans.empty"),
              loading: t("common.loading"),
              close: t("public.veterans.map_close_province"),
              searchPlaceholder: t("public.veterans.map_search_placeholder"),
              search: t("public.veterans.map_search"),
              previous: t("table.previous"),
              next: t("table.next"),
              pageInfo: t("public.veterans.map_page_info"),
            }}
            onClose={() => handleProvinceSelect(null)}
          />
        ) : null
      }
      labels={{
        title: t("public.veterans.map_title"),
        description: t("public.veterans.map_description"),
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
