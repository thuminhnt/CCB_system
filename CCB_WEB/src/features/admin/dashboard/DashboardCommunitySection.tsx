import { ActivityTimeline } from "@/features/admin/dashboard/components/ActivityTimeline";
import { CommunityDistributionMap } from "@/features/admin/dashboard/components/CommunityDistributionMap";
import { ProvinceDetailPanel } from "@/features/admin/dashboard/components/ProvinceDetailPanel";
import { DashboardRefreshButton } from "@/features/admin/dashboard/DashboardRefreshButton";
import { DashboardSectionHeader } from "@/features/admin/dashboard/DashboardSectionHeader";
import type {
  ActivityTimelineItem,
  ProvinceDetail,
  ProvinceDistribution,
  ProvinceDistributionMetric,
  SelectedProvince,
} from "@/features/admin/dashboard/dashboard.types";
import type { ProvinceDetailFilters } from "@/features/admin/dashboard/useDashboardCommunity";
import { useI18n } from "@/i18n/I18nProvider";

type DashboardCommunitySectionProps = {
  metric: ProvinceDistributionMetric;
  onMetricChange: (metric: ProvinceDistributionMetric) => void;
  selectedProvince: SelectedProvince | null;
  onProvinceSelect: (province: SelectedProvince | null) => void;
  distribution: ProvinceDistribution | null;
  provinceDetail: ProvinceDetail | null;
  filters: ProvinceDetailFilters;
  onFiltersChange: (patch: Partial<ProvinceDetailFilters>) => void;
  loadingDistribution: boolean;
  loadingDetail: boolean;
  formatNumber: (value: number) => string;
  isRefreshing: boolean;
  onRefresh: () => void;
  timelineItems: ActivityTimelineItem[];
  timelineLoading: boolean;
};

export function DashboardCommunitySection({
  metric,
  onMetricChange,
  selectedProvince,
  onProvinceSelect,
  distribution,
  provinceDetail,
  filters,
  onFiltersChange,
  loadingDistribution,
  loadingDetail,
  formatNumber,
  isRefreshing,
  onRefresh,
  timelineItems,
  timelineLoading,
}: DashboardCommunitySectionProps) {
  const { t, locale } = useI18n();

  return (
    <section className="flex flex-col gap-4">
      <DashboardSectionHeader
        variant="chrome"
        title={t("dashboard.section_community_map")}
        description={t("dashboard.section_community_map_desc")}
        action={
          <DashboardRefreshButton
            isRefreshing={isRefreshing}
            onRefresh={onRefresh}
          />
        }
      />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <CommunityDistributionMap
          metric={metric}
          onMetricChange={onMetricChange}
          selectedProvince={selectedProvince}
          onProvinceSelect={onProvinceSelect}
          distribution={distribution}
          loading={loadingDistribution}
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
            clickHint: t("dashboard.map.click_hint"),
          }}
        />
        <ProvinceDetailPanel
          metric={metric}
          selectedProvince={selectedProvince}
          detail={provinceDetail}
          filters={filters}
          onFiltersChange={onFiltersChange}
          loading={loadingDetail}
          locale={locale}
          formatNumber={formatNumber}
          labels={{
            titleHometown: t("dashboard.detail.title_hometown"),
            titleUnit: t("dashboard.detail.title_unit"),
            titleEvents: t("dashboard.detail.title_events"),
            description: t("dashboard.detail.description"),
            selectProvince: t("dashboard.detail.select_province"),
            empty: t("dashboard.detail.empty"),
            loading: t("common.loading"),
            totalRecords: t("dashboard.detail.total_records"),
            filterName: t("dashboard.detail.filter_name"),
            filterNamePlaceholder: t("dashboard.detail.filter_name_placeholder"),
            filterUnit: t("dashboard.detail.filter_unit"),
            filterStatus: t("dashboard.detail.filter_status"),
            filterEventDate: t("dashboard.detail.filter_event_date"),
            filterEventDatePlaceholder: t("dashboard.detail.filter_event_date_placeholder"),
            hometown: t("dashboard.detail.hometown"),
            unit: t("dashboard.detail.unit"),
            region: t("dashboard.detail.region"),
            period: t("dashboard.detail.period"),
            years: t("dashboard.detail.years"),
            role: t("dashboard.detail.role"),
            eventDate: t("dashboard.detail.event_date"),
            location: t("dashboard.detail.location"),
            participants: t("dashboard.detail.participants"),
            statusUpcoming: t("dashboard.detail.status_upcoming"),
            statusOngoing: t("dashboard.detail.status_ongoing"),
            statusCompleted: t("dashboard.detail.status_completed"),
            statusCancelled: t("dashboard.detail.status_cancelled"),
            all: t("common.all"),
          }}
        />
      </div>
      <ActivityTimeline
        items={timelineItems}
        loading={timelineLoading}
        locale={locale}
        labels={{
          title: t("dashboard.timeline.title"),
          description: t("dashboard.timeline.description"),
          empty: t("dashboard.timeline.empty"),
          loading: t("common.loading"),
          registeredAt: t("dashboard.timeline.registered_at"),
          eventDate: t("dashboard.timeline.event_date"),
          statusRegistered: t("dashboard.timeline.status_registered"),
          statusAttended: t("dashboard.timeline.status_attended"),
          statusCancelled: t("dashboard.timeline.status_cancelled"),
        }}
      />
    </section>
  );
}
