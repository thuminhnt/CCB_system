import { useRef } from "react";
import { Link } from "react-router-dom";
import { VeteranEventCalendar } from "@/features/veteran/home/VeteranEventCalendar";
import { VeteranDashboardChartsRow } from "@/features/veteran/home/VeteranDashboardChartsRow";
import { VeteranDashboardProfileCard } from "@/features/veteran/home/VeteranDashboardProfileCard";
import { VeteranDashboardRecentConnectionsCard } from "@/features/veteran/home/VeteranDashboardRecentConnectionsCard";
import { VeteranDashboardServiceHistoryCard } from "@/features/veteran/home/VeteranDashboardServiceHistoryCard";
import { VeteranDashboardStatsRow } from "@/features/veteran/home/VeteranDashboardStatsRow";
import { VeteranDashboardUpcomingEventsCard } from "@/features/veteran/home/VeteranDashboardUpcomingEventsCard";
import { VeteranVerificationBanner } from "@/features/veteran/home/VeteranVerificationBanner";
import { useVeteranDashboardViewModel } from "@/features/veteran/home/useVeteranDashboardViewModel";
import type { VeteranDashboardData } from "@/features/veteran/home/useVeteranDashboardData";
import { Button } from "@/ui/button";
import { useReveal } from "@/shared/motion/useReveal";
import "@/features/veteran/home/veteranDashboard.css";

type VeteranDashboardProps = {
  data: VeteranDashboardData;
};

export function VeteranDashboard({ data }: VeteranDashboardProps) {
  const vm = useVeteranDashboardViewModel(data);
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, { duration: 0.55, stagger: 0.06 });

  return (
    <div className="veteran-dashboard uc-portal__body !pt-6" ref={rootRef}>
      <div className="flex w-full flex-col gap-6">
        <VeteranVerificationBanner />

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

        <section data-reveal>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="veteran-dashboard__section-title">
                {vm.t("veteran_home.calendar_section")}
              </h2>
              <p className="veteran-dashboard__section-desc">
                {vm.t("veteran_home.calendar_section_desc")}
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-[var(--uc-canvas-red)]">
              <Link to="/veteran/registrations">{vm.t("veteran_home.view_all_registrations")}</Link>
            </Button>
          </div>
          <VeteranEventCalendar items={vm.participation} embedded />
        </section>
      </div>
    </div>
  );
}
