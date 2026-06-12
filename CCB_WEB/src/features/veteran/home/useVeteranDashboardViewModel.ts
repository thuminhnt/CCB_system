import { useMemo } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import type { VeteranDashboardData } from "@/features/veteran/home/useVeteranDashboardData";
import { translateEnumLabel } from "@/features/veteran/home/veteranDashboardLabels";
import { communityEventTypeLabel } from "@/shared/media/eventTypeLabel";
import {
  buildConnectionStatusChart,
  buildConnectionTypeChart,
  buildRegistrationStatusChart,
  countPendingIncoming,
  getRecentConnections,
  getUpcomingEvents,
} from "@/features/veteran/home/veteranDashboard.utils";

export function useVeteranDashboardViewModel(data: VeteranDashboardData) {
  const { t, locale } = useI18n();
  const { veteran, account, serviceHistory, participation, connections } = data;

  const avatarSrc =
    resolveMediaUrl(veteran.avatarUrl) ?? resolveMediaUrl(account.avatarUrl);

  const connectionStatusChart = useMemo(
    () =>
      buildConnectionStatusChart(connections, (status) =>
        translateEnumLabel(t, "connections.status", status)
      ),
    [connections, t]
  );

  const registrationStatusChart = useMemo(
    () =>
      buildRegistrationStatusChart(participation, (status) =>
        translateEnumLabel(t, "event_registrations.status", status)
      ),
    [participation, t]
  );

  const connectionTypeChart = useMemo(
    () =>
      buildConnectionTypeChart(connections, (type) =>
        translateEnumLabel(t, "connections.type", type)
      ),
    [connections, t]
  );

  const pendingIncoming = countPendingIncoming(connections, veteran.id);
  const acceptedCount = connections.filter((row) => row.status === "accepted").length;
  const activeRegistrations = participation.filter((row) => row.status !== "cancelled").length;
  const recentConnections = getRecentConnections(connections);
  const upcomingEvents = getUpcomingEvents(participation);

  return {
    t,
    locale,
    veteran,
    account,
    serviceHistory,
    participation,
    connections,
    avatarSrc,
    connectionStatusChart,
    registrationStatusChart,
    connectionTypeChart,
    pendingIncoming,
    acceptedCount,
    activeRegistrations,
    recentConnections,
    upcomingEvents,
    veteranStatusLabel: translateEnumLabel(t, "veterans.status", veteran.status),
    registrationStatusLabel: (status: string) =>
      translateEnumLabel(t, "event_registrations.status", status),
    connectionStatusLabel: (status: string) =>
      translateEnumLabel(t, "connections.status", status),
    connectionTypeLabel: (type: string) => translateEnumLabel(t, "connections.type", type),
    eventTypeLabel: (eventType: string) => communityEventTypeLabel(t, eventType),
  };
}
