import { useMemo } from "react";
import { RefreshCwIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { CommunityDistributionMap } from "@/features/admin/dashboard/components/CommunityDistributionMap";
import { ProvinceDetailPanel } from "@/features/admin/dashboard/components/ProvinceDetailPanel";
import { SimpleBarChart } from "@/features/admin/dashboard/components/SimpleBarChart";
import { StatCard } from "@/features/admin/dashboard/components/StatCard";
import { useDashboardCommunity } from "@/features/admin/dashboard/useDashboardCommunity";
import { useDashboardStats } from "@/features/admin/dashboard/useDashboardStats";
import { useI18n } from "@/i18n/I18nProvider";
import type { ChartItem } from "@/features/admin/dashboard/components/SimpleBarChart";

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export function DashboardPage() {
  const { t, locale } = useI18n();
  const { dt1, dt2, loading, refresh } = useDashboardStats();
  const {
    metric,
    setMetric,
    distribution,
    selectedProvince,
    selectProvince,
    provinceDetail,
    filters,
    updateFilters,
    loadingDistribution,
    loadingDetail,
    refresh: refreshCommunity,
  } = useDashboardCommunity();
  const numberFormat = useMemo(
    () => new Intl.NumberFormat(locale === "en" ? "en-US" : "vi-VN"),
    [locale]
  );
  const formatNumber = (value: number) => numberFormat.format(value);
  const isRefreshing = loading || loadingDistribution || loadingDetail;

  const unknownVeterans = dt1
    ? Math.max(0, dt1.totalVeterans - dt1.activeVeterans - dt1.deceasedVeterans)
    : null;

  const veteranChart: ChartItem[] = [
    {
      label: t("dashboard.labels.active"),
      value: dt1?.activeVeterans ?? null,
      colorClass: "bg-success",
    },
    {
      label: t("dashboard.labels.deceased"),
      value: dt1?.deceasedVeterans ?? null,
      colorClass: "bg-destructive",
    },
    {
      label: t("dashboard.labels.unknown"),
      value: unknownVeterans,
      colorClass: "bg-accent",
    },
  ];

  const activityChart: ChartItem[] = [
    {
      label: t("dashboard.labels.events"),
      value: dt1?.totalEvents ?? null,
      colorClass: "bg-primary",
    },
    {
      label: t("dashboard.labels.upcoming"),
      value: dt1?.upcomingEvents ?? null,
      colorClass: "bg-success",
    },
    {
      label: t("dashboard.labels.registrations"),
      value: dt1?.totalRegistrations ?? null,
      colorClass: "bg-secondary",
    },
    {
      label: t("dashboard.labels.connections"),
      value: dt1?.totalConnections ?? null,
      colorClass: "bg-muted",
    },
    {
      label: t("dashboard.labels.pending"),
      value: dt1?.pendingConnections ?? null,
      colorClass: "bg-accent",
    },
  ];

  const contentChart: ChartItem[] = [
    {
      label: t("dashboard.labels.events"),
      value: dt2?.totalHistoricalEvents ?? null,
      colorClass: "bg-primary",
    },
    {
      label: t("dashboard.labels.articles"),
      value: dt2?.totalArticles ?? null,
      colorClass: "bg-success",
    },
    {
      label: t("dashboard.labels.tags"),
      value: dt2?.totalTags ?? null,
      colorClass: "bg-accent",
    },
    {
      label: t("dashboard.labels.media"),
      value: dt2?.totalMediaFiles ?? null,
      colorClass: "bg-secondary",
    },
    {
      label: t("dashboard.labels.figures"),
      value: dt2?.totalHistoricalFigures ?? null,
      colorClass: "bg-muted",
    },
  ];

  const publishChart: ChartItem[] = [
    {
      label: `${t("dashboard.labels.published")} (${t("dashboard.labels.events")})`,
      value: dt2?.publishedHistoricalEvents ?? null,
      colorClass: "bg-primary",
    },
    {
      label: `${t("dashboard.labels.draft")} (${t("dashboard.labels.events")})`,
      value: dt2?.draftHistoricalEvents ?? null,
      colorClass: "bg-muted",
    },
    {
      label: `${t("dashboard.labels.published")} (${t("dashboard.labels.articles")})`,
      value: dt2?.publishedArticles ?? null,
      colorClass: "bg-success",
    },
    {
      label: `${t("dashboard.labels.draft")} (${t("dashboard.labels.articles")})`,
      value: dt2?.draftArticles ?? null,
      colorClass: "bg-secondary",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">
            {t("dashboard.page_title")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("dashboard.page_description")}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void refresh();
            void refreshCommunity();
          }}
          disabled={isRefreshing}
          className="self-start md:self-auto"
          aria-label={t("common.refresh")}
        >
          {isRefreshing ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <RefreshCwIcon data-icon="inline-start" />
          )}
          {t("common.refresh")}
        </Button>
      </div>

      <section className="flex flex-col gap-4">
        <SectionHeader
          title={t("dashboard.section_community_map")}
          description={t("dashboard.section_community_map_desc")}
        />
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <CommunityDistributionMap
            metric={metric}
            onMetricChange={setMetric}
            selectedProvince={selectedProvince}
            onProvinceSelect={selectProvince}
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
            onFiltersChange={updateFilters}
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
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeader
          title={t("dashboard.section_dt1")}
          description={t("dashboard.section_dt1_desc")}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label={t("dashboard.stats.total_veterans")}
            value={dt1?.totalVeterans ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.active_veterans")}
            value={dt1?.activeVeterans ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.deceased_veterans")}
            value={dt1?.deceasedVeterans ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.total_events")}
            value={dt1?.totalEvents ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.total_registrations")}
            value={dt1?.totalRegistrations ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.total_connections")}
            value={dt1?.totalConnections ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.pending_connections")}
            value={dt1?.pendingConnections ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.total_units")}
            value={dt1?.totalMilitaryUnits ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.total_regions")}
            value={dt1?.totalRegions ?? null}
            formatValue={formatNumber}
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <SimpleBarChart
            title={t("dashboard.charts.veteran_status")}
            data={veteranChart}
            formatValue={formatNumber}
          />
          <SimpleBarChart
            title={t("dashboard.charts.community_activity")}
            data={activityChart}
            formatValue={formatNumber}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeader
          title={t("dashboard.section_dt2")}
          description={t("dashboard.section_dt2_desc")}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label={t("dashboard.stats.total_historical_events")}
            value={dt2?.totalHistoricalEvents ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.total_articles")}
            value={dt2?.totalArticles ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.published_articles")}
            value={dt2?.publishedArticles ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.draft_articles")}
            value={dt2?.draftArticles ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.total_tags")}
            value={dt2?.totalTags ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.total_media")}
            value={dt2?.totalMediaFiles ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.total_figures")}
            value={dt2?.totalHistoricalFigures ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.views_events")}
            value={dt2?.totalViewsHistoricalEvents ?? null}
            formatValue={formatNumber}
          />
          <StatCard
            label={t("dashboard.stats.views_articles")}
            value={dt2?.totalViewsArticles ?? null}
            formatValue={formatNumber}
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <SimpleBarChart
            title={t("dashboard.charts.content_totals")}
            data={contentChart}
            formatValue={formatNumber}
          />
          <SimpleBarChart
            title={t("dashboard.charts.publication_status")}
            data={publishChart}
            formatValue={formatNumber}
          />
        </div>
      </section>
    </div>
  );
}
