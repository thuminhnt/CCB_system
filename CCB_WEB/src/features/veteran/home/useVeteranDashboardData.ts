import { useEffect, useState } from "react";
import { fetchVeteranConnections } from "@/features/admin/connections/connectionsService";
import type { VeteranConnection } from "@/features/admin/connections/connection.types";
import { fetchServiceHistoryByVeteran } from "@/features/admin/veterans/serviceHistoryService";
import type { ServiceHistory } from "@/features/admin/veterans/serviceHistory.types";
import {
  fetchMyVeteranProfile,
  fetchVeteranParticipation,
} from "@/features/admin/veterans/veteransService";
import type { VeteranParticipation } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { fetchProfile } from "@/shared/profile/profileService";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export type VeteranAccountSummary = {
  fullName: string;
  email: string;
  avatarUrl: string | null;
};

export type VeteranDashboardData = {
  veteran: Veteran;
  account: VeteranAccountSummary;
  serviceHistory: ServiceHistory[];
  participation: VeteranParticipation[];
  connections: VeteranConnection[];
};

type DashboardLoadState = "loading" | "missing" | "ready";

export function useVeteranDashboardData() {
  const { t } = useI18n();
  const [loadState, setLoadState] = useState<DashboardLoadState>("loading");
  const [data, setData] = useState<VeteranDashboardData | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoadState("loading");
      try {
        const veteran = await fetchMyVeteranProfile();
        const [account, serviceHistory, participation, connections] = await Promise.all([
          fetchProfile(),
          fetchServiceHistoryByVeteran(veteran.id),
          fetchVeteranParticipation(veteran.id),
          fetchVeteranConnections({ veteranId: veteran.id }),
        ]);

        if (cancelled) return;

        setData({
          veteran,
          account: {
            fullName: account.fullName,
            email: account.email,
            avatarUrl: account.avatarUrl ?? null,
          },
          serviceHistory,
          participation,
          connections,
        });
        setLoadState("ready");
      } catch {
        if (!cancelled) {
          setData(null);
          setLoadState("missing");
        }
      }
    };

    void load().catch((err: unknown) => {
      if (!cancelled) {
        appToast.error(formatApiError(err, t, "veteran_home.load_failed"));
        setLoadState("missing");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [t]);

  return { loadState, data };
}
