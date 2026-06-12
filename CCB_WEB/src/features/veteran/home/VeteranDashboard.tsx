import { Link } from "react-router-dom";
import { VeteranEventCalendar } from "@/features/veteran/home/VeteranEventCalendar";
import { VeteranDashboardChartsRow } from "@/features/veteran/home/VeteranDashboardChartsRow";
import { VeteranDashboardProfileCard } from "@/features/veteran/home/VeteranDashboardProfileCard";
import { VeteranDashboardRecentConnectionsCard } from "@/features/veteran/home/VeteranDashboardRecentConnectionsCard";
import { VeteranDashboardServiceHistoryCard } from "@/features/veteran/home/VeteranDashboardServiceHistoryCard";
import { VeteranDashboardStatsRow } from "@/features/veteran/home/VeteranDashboardStatsRow";
import { VeteranDashboardUpcomingEventsCard } from "@/features/veteran/home/VeteranDashboardUpcomingEventsCard";
import { useVeteranDashboardViewModel } from "@/features/veteran/home/useVeteranDashboardViewModel";
import type { VeteranDashboardData } from "@/features/veteran/home/useVeteranDashboardData";
import { PageViewHeader } from "@/shared/ui/PageViewHeader";
import { Button } from "@/ui/button";

type VeteranDashboardProps = {
  data: VeteranDashboardData;
};

export function VeteranDashboard({ data }: VeteranDashboardProps) {
  const vm = useVeteranDashboardViewModel(data);

  return (
    <div className="veteran-dashboard flex w-full flex-col gap-6">
      <PageViewHeader
        title={vm.t("veteran_home.title")}
        description={vm.t("veteran_home.description")}
      />

      <VeteranDashboardStatsRow
        t={vm.t}
        connections={vm.connections}
        acceptedCount={vm.acceptedCount}
        pendingIncoming={vm.pendingIncoming}
        activeRegistrations={vm.activeRegistrations}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <VeteranDashboardProfileCard
          t={vm.t}
          veteran={vm.veteran}
          account={vm.account}
          avatarSrc={vm.avatarSrc}
          veteranStatusLabel={vm.veteranStatusLabel}
        />
        <VeteranDashboardServiceHistoryCard t={vm.t} serviceHistory={vm.serviceHistory} />
      </div>

      <VeteranDashboardChartsRow
        t={vm.t}
        connectionStatusChart={vm.connectionStatusChart}
        registrationStatusChart={vm.registrationStatusChart}
        connectionTypeChart={vm.connectionTypeChart}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <VeteranDashboardRecentConnectionsCard
          t={vm.t}
          locale={vm.locale}
          veteran={vm.veteran}
          recentConnections={vm.recentConnections}
          connectionTypeLabel={vm.connectionTypeLabel}
          connectionStatusLabel={vm.connectionStatusLabel}
        />
        <VeteranDashboardUpcomingEventsCard
          t={vm.t}
          locale={vm.locale}
          upcomingEvents={vm.upcomingEvents}
        />
      </div>

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {vm.t("veteran_home.calendar_section")}
            </h2>
            <p className="text-sm text-muted-foreground">{vm.t("veteran_home.calendar_section_desc")}</p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/veteran/registrations">{vm.t("veteran_home.view_all_registrations")}</Link>
          </Button>
        </div>
        <VeteranEventCalendar items={vm.participation} embedded />
      </section>
    </div>
  );
}
