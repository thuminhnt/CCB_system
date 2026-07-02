import { DashboardActionBadges } from "@/features/admin/dashboard/DashboardActionBadges";
import { DashboardCommunitySection } from "@/features/admin/dashboard/DashboardCommunitySection";
import { VeteranMapMarkersPanel } from "@/features/admin/dashboard/components/VeteranMapMarkersPanel";
import { DashboardDt1Section } from "@/features/admin/dashboard/DashboardDt1Section";
import { DashboardDt2Section } from "@/features/admin/dashboard/DashboardDt2Section";
import { useDashboardActivity } from "@/features/admin/dashboard/useDashboardActivity";
import { useDashboardCharts } from "@/features/admin/dashboard/useDashboardCharts";
import { useDashboardCommunity } from "@/features/admin/dashboard/useDashboardCommunity";
import { useDashboardStats } from "@/features/admin/dashboard/useDashboardStats";
import { fetchVeteranVerificationRequests } from "@/features/veteran/verification/veteranVerificationService";
import { useEffect, useState } from "react";

export function DashboardPage() {
  const { dt1, dt2, loading, refresh } = useDashboardStats();
  const community = useDashboardCommunity();
  const activity = useDashboardActivity();
  const charts = useDashboardCharts(dt1, dt2);
  const [pendingVerifications, setPendingVerifications] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadPending() {
      try {
        const items = await fetchVeteranVerificationRequests("pending");
        if (!cancelled) setPendingVerifications(items.length);
      } catch {
        if (!cancelled) setPendingVerifications(null);
      }
    }
    void loadPending();
    return () => {
      cancelled = true;
    };
  }, []);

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
      <DashboardActionBadges
        dt1={dt1}
        dt2={dt2}
        pendingVerifications={pendingVerifications}
      />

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
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        timelineItems={activity.items}
        timelineLoading={activity.loading}
      />

      <DashboardDt1Section
        formatNumber={charts.formatNumber}
        veteranDonut={charts.veteranDonut}
        totalVeterans={charts.totalVeterans}
        communityActivity={charts.communityActivity}
        connectionStack={charts.connectionStack}
        infrastructure={charts.infrastructure}
      />

      <VeteranMapMarkersPanel />

      <DashboardDt2Section
        formatNumber={charts.formatNumber}
        contentInventory={charts.contentInventory}
        publicationDonut={charts.publicationDonut}
        contentViews={charts.contentViews}
        totalContentItems={totalContentItems}
      />
    </div>
  );
}
