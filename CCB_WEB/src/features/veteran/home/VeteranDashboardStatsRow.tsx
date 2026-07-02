import { CalendarDays, Link2, Users } from "lucide-react";
import { VeteranDashboardStatCard } from "@/features/veteran/home/VeteranDashboardStatCard";
import type { useVeteranDashboardViewModel } from "@/features/veteran/home/useVeteranDashboardViewModel";

type VeteranDashboardStatsRowProps = Pick<
  ReturnType<typeof useVeteranDashboardViewModel>,
  "t" | "connections" | "acceptedCount" | "pendingIncoming" | "activeRegistrations"
>;

export function VeteranDashboardStatsRow({
  t,
  connections,
  acceptedCount,
  pendingIncoming,
  activeRegistrations,
}: VeteranDashboardStatsRowProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <VeteranDashboardStatCard
        label={t("veteran_home.stats.connections")}
        value={connections.length}
        icon={<Link2 className="size-5" />}
        to="/veteran/connections"
      />
      <VeteranDashboardStatCard
        label={t("veteran_home.stats.accepted")}
        value={acceptedCount}
        icon={<Users className="size-5" />}
        to="/veteran/connections?status=accepted"
      />
      <VeteranDashboardStatCard
        label={t("veteran_home.stats.pending")}
        value={pendingIncoming}
        icon={<Users className="size-5" />}
        hint={t("veteran_home.stats.pending_hint")}
        to="/veteran/connections?status=pending"
      />
      <VeteranDashboardStatCard
        label={t("veteran_home.stats.events")}
        value={activeRegistrations}
        icon={<CalendarDays className="size-5" />}
        to="/veteran/registrations"
      />
    </div>
  );
}
