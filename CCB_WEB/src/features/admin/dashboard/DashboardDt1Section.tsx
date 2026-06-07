import { DonutChart } from "@/features/admin/dashboard/components/DonutChart";
import { HorizontalBarChart } from "@/features/admin/dashboard/components/HorizontalBarChart";
import { StackedBarChart } from "@/features/admin/dashboard/components/StackedBarChart";
import { VerticalBarChart } from "@/features/admin/dashboard/components/VerticalBarChart";
import { DashboardSectionHeader } from "@/features/admin/dashboard/DashboardSectionHeader";
import type { ChartItem } from "@/features/admin/dashboard/components/chart.types";
import { useI18n } from "@/i18n/I18nProvider";

type DashboardDt1SectionProps = {
  formatNumber: (value: number) => string;
  veteranDonut: ChartItem[];
  totalVeterans: number | null;
  communityActivity: ChartItem[];
  connectionStack: ChartItem[];
  infrastructure: ChartItem[];
};

export function DashboardDt1Section({
  formatNumber,
  veteranDonut,
  totalVeterans,
  communityActivity,
  connectionStack,
  infrastructure,
}: DashboardDt1SectionProps) {
  const { t } = useI18n();

  return (
    <section className="flex flex-col gap-4">
      <DashboardSectionHeader
        title={t("dashboard.section_dt1")}
        description={t("dashboard.section_dt1_desc")}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <DonutChart
          title={t("dashboard.charts.veteran_status")}
          description={t("dashboard.charts.veteran_status_desc")}
          data={veteranDonut}
          formatValue={formatNumber}
          centerLabel={t("dashboard.stats.total_veterans")}
          centerValue={totalVeterans}
        />
        <VerticalBarChart
          title={t("dashboard.charts.community_activity")}
          description={t("dashboard.charts.community_activity_desc")}
          data={communityActivity}
          formatValue={formatNumber}
        />
        <StackedBarChart
          title={t("dashboard.charts.connection_health")}
          description={t("dashboard.charts.connection_health_desc")}
          data={connectionStack}
          formatValue={formatNumber}
        />
        <HorizontalBarChart
          title={t("dashboard.charts.infrastructure")}
          description={t("dashboard.charts.infrastructure_desc")}
          data={infrastructure}
          formatValue={formatNumber}
        />
      </div>
    </section>
  );
}
