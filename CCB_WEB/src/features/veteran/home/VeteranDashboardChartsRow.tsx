import { DonutChart } from "@/features/admin/dashboard/components/DonutChart";
import { VerticalBarChart } from "@/features/admin/dashboard/components/VerticalBarChart";
import { formatDashboardCount } from "@/features/veteran/home/veteranDashboardLabels";
import type { useVeteranDashboardViewModel } from "@/features/veteran/home/useVeteranDashboardViewModel";

type VeteranDashboardChartsRowProps = Pick<
  ReturnType<typeof useVeteranDashboardViewModel>,
  | "t"
  | "connectionStatusChart"
  | "registrationStatusChart"
  | "connectionTypeChart"
>;

export function VeteranDashboardChartsRow({
  t,
  connectionStatusChart,
  registrationStatusChart,
  connectionTypeChart,
}: VeteranDashboardChartsRowProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <DonutChart
        title={t("veteran_home.charts.connections")}
        description={t("veteran_home.charts.connections_desc")}
        data={connectionStatusChart}
        formatValue={formatDashboardCount}
        centerLabel={t("veteran_home.charts.total")}
      />
      <DonutChart
        title={t("veteran_home.charts.registrations")}
        description={t("veteran_home.charts.registrations_desc")}
        data={registrationStatusChart}
        formatValue={formatDashboardCount}
        centerLabel={t("veteran_home.charts.total")}
      />
      <VerticalBarChart
        title={t("veteran_home.charts.connection_types")}
        description={t("veteran_home.charts.connection_types_desc")}
        data={connectionTypeChart}
        formatValue={formatDashboardCount}
      />
    </div>
  );
}
