import { DashboardCommunitySection } from "@/features/admin/dashboard/DashboardCommunitySection";
import { DashboardKpiRow } from "@/features/admin/dashboard/DashboardKpiRow";
import { DashboardRefreshButton } from "@/features/admin/dashboard/DashboardRefreshButton";
import { DashboardSectionHeader } from "@/features/admin/dashboard/DashboardSectionHeader";
import { DashboardStatsTabs } from "@/features/admin/dashboard/DashboardStatsTabs";
import { VeteranMapMarkersPanel } from "@/features/admin/dashboard/components/VeteranMapMarkersPanel";
import { DashboardDt1Section } from "@/features/admin/dashboard/DashboardDt1Section";
import { DashboardDt2Section } from "@/features/admin/dashboard/DashboardDt2Section";
import { useDashboardActivity } from "@/features/admin/dashboard/useDashboardActivity";
import { useDashboardCharts } from "@/features/admin/dashboard/useDashboardCharts";
import { useDashboardCommunity } from "@/features/admin/dashboard/useDashboardCommunity";
import { useDashboardStats } from "@/features/admin/dashboard/useDashboardStats";
import { useI18n } from "@/i18n/I18nProvider";

export function DashboardPage() {
  const { t } = useI18n();
  const { dt1, dt2, loading, refresh } = useDashboardStats();
  const community = useDashboardCommunity();
  const activity = useDashboardActivity();
  const charts = useDashboardCharts(dt1, dt2);

  const totalContentItems = dt2
    ? dt2.publishedHistoricalEvents +
      dt2.draftHistoricalEvents +
      dt2.publishedArticles +
      dt2.draftArticles
    : null;

  const isRefreshing =
    loading || community.loadingDistribution || community.loadingDetail || activity.loading;

  const handleRefresh = () => {
    void refresh();
    void community.refresh();
    void activity.refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      <DashboardSectionHeader
        variant="chrome"
        title={t("dashboard.section_community_map")}
        action={
          <DashboardRefreshButton
            isRefreshing={isRefreshing}
            onRefresh={handleRefresh}
          />
        }
      />

      <DashboardKpiRow dt1={dt1} dt2={dt2} formatNumber={charts.formatNumber} />

      <DashboardCommunitySection
        metric={community.metric}
        onMetricChange={community.setMetric}
        selectedProvince={community.selectedProvince}
        onProvinceSelect={community.selectProvince}
        distribution={community.distribution}
        provinceDetail={community.provinceDetail}
        filters={community.filters}
        onFiltersChange={community.updateFilters}
        loadingDistribution={community.loadingDistribution}
        loadingDetail={community.loadingDetail}
        formatNumber={charts.formatNumber}
        timelineItems={activity.items}
        timelineLoading={activity.loading}
      />

      <DashboardStatsTabs
        dt1Content={
          <>
            <DashboardDt1Section
              formatNumber={charts.formatNumber}
              veteranDonut={charts.veteranDonut}
              totalVeterans={charts.totalVeterans}
              communityActivity={charts.communityActivity}
              connectionStack={charts.connectionStack}
              infrastructure={charts.infrastructure}
            />
            <VeteranMapMarkersPanel />
          </>
        }
        dt2Content={
          <DashboardDt2Section
            formatNumber={charts.formatNumber}
            contentInventory={charts.contentInventory}
            publicationDonut={charts.publicationDonut}
            contentViews={charts.contentViews}
            totalContentItems={totalContentItems}
          />
        }
      />
    </div>
  );
}
