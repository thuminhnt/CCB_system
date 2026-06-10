import { useCallback, useEffect, useMemo, useState } from "react";
import {
  deleteConnection,
  fetchVeteranConnections,
  updateConnectionStatus,
} from "@/features/admin/connections/connectionsService";
import { fetchMyVeteranProfile } from "@/features/admin/veterans/veteransService";
import type { VeteranConnection } from "@/features/admin/connections/connection.types";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import type { UserConnectionsView } from "@/features/user/connections/userConnectionsPage.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export function useUserConnectionsPage() {
  const { t, locale } = useI18n();
  const [profile, setProfile] = useState<Veteran | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);
  const [connections, setConnections] = useState<VeteranConnection[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [actingId, setActingId] = useState<string | null>(null);
  const [view, setView] = useState<UserConnectionsView>("connections");

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      setProfileLoading(true);
      setProfileMissing(false);
      try {
        const v = await fetchMyVeteranProfile();
        if (!cancelled) setProfile(v);
      } catch {
        if (!cancelled) {
          setProfile(null);
          setProfileMissing(true);
        }
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    };

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadConnections = useCallback(async () => {
    if (!profile?.id) {
      setConnections([]);
      return;
    }
    setLoading(true);
    try {
      const list = await fetchVeteranConnections({
        veteranId: profile.id,
        status: "all",
      });
      setConnections(list);
    } catch (e: unknown) {
      setConnections([]);
      appToast.error(formatApiError(e, t, "user_connections.load_failed"));
    } finally {
      setLoading(false);
    }
  }, [profile?.id, t]);

  useEffect(() => {
    void loadConnections();
  }, [loadConnections]);

  const filteredConnections = useMemo(() => {
    if (statusFilter === "all") return connections;
    return connections.filter((row) => row.status === statusFilter);
  }, [connections, statusFilter]);

  const sortedConnections = useMemo(
    () =>
      [...filteredConnections].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [filteredConnections]
  );

  const excludeVeteranIds = useMemo(() => {
    if (!profile?.id) return [];
    const otherIds = connections.map((row) =>
      row.veteranId1 === profile.id ? row.veteranId2 : row.veteranId1
    );
    return [profile.id, ...otherIds];
  }, [connections, profile?.id]);

  const handleStatusUpdate = async (id: string, status: "accepted" | "rejected") => {
    setActingId(id);
    try {
      await updateConnectionStatus(id, status);
      appToast.success("connections.save_success");
      await loadConnections();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "connections.save_failed"));
    } finally {
      setActingId(null);
    }
  };

  const handleCancelRequest = async (id: string) => {
    setActingId(id);
    try {
      await deleteConnection(id);
      appToast.success("user_connections.cancel_success");
      await loadConnections();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "user_connections.cancel_failed"));
    } finally {
      setActingId(null);
    }
  };

  const viewOptions = useMemo(
    () =>
      [
        { value: "connections" as const, label: t("user_connections.tabs.connections") },
        { value: "suggestions" as const, label: t("user_connections.tabs.suggestions") },
      ] as const,
    [t]
  );

  const pageDescription =
    view === "connections"
      ? t("user_connections.description")
      : t("connections.suggestions.description");

  return {
    t,
    locale,
    profile,
    profileLoading,
    profileMissing,
    loading,
    statusFilter,
    setStatusFilter,
    actingId,
    view,
    setView,
    viewOptions,
    pageDescription,
    sortedConnections,
    excludeVeteranIds,
    loadConnections,
    handleStatusUpdate,
    handleCancelRequest,
  };
}
