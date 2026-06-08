import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ConnectionSuggestionsPanel } from "@/features/admin/connections/ConnectionSuggestionsPanel";
import {
  CONNECTION_STATUSES,
  type VeteranConnection,
} from "@/features/admin/connections/connection.types";
import {
  deleteConnection,
  fetchVeteranConnections,
  updateConnectionStatus,
} from "@/features/admin/connections/connectionsService";
import { fetchMyVeteranProfile } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { CardEmptyState, PageViewHeader, SegmentToggle } from "@/shared/ui";
import { VeteranAvatar } from "@/shared/veteran/VeteranAvatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";

type ConnectionsView = "connections" | "suggestions";

export function UserConnectionsPage() {
  const { t, locale } = useI18n();
  const [profile, setProfile] = useState<Veteran | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);
  const [connections, setConnections] = useState<VeteranConnection[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [actingId, setActingId] = useState<string | null>(null);
  const [view, setView] = useState<ConnectionsView>("connections");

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

  const connectionTypeLabel = (type: string) => {
    const key = `connections.type.${type}`;
    const label = t(key);
    return label === key ? type : label;
  };

  const connectionStatusLabel = (status: string) => {
    const key = `connections.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  if (profileLoading) {
    return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
  }

  if (profileMissing || !profile) {
    return (
      <div className="w-full max-w-2xl">
        <h1 className="text-2xl font-semibold text-brand-brown">
          {t("user_connections.title")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("user_connections.no_profile")}
        </p>
        <Link
          to="/profile"
          className="mt-4 inline-block text-sm font-medium text-brand-red hover:underline"
        >
          {t("user_connections.go_profile")}
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      <PageViewHeader
        title={t("user_connections.title")}
        description={pageDescription}
        actions={<SegmentToggle value={view} onChange={setView} options={viewOptions} />}
      />

      {view === "connections" ? (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <label className="text-sm font-medium text-brand-brown">
              {t("connections.filter_status")}
            </label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("common.all")}</SelectItem>
                {CONNECTION_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {t(`connections.status.${status}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <CardEmptyState bordered={false} minHeightClass="min-h-32">
              {t("common.loading")}
            </CardEmptyState>
          ) : sortedConnections.length === 0 ? (
            <CardEmptyState>{t("user_connections.empty")}</CardEmptyState>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {sortedConnections.map((row) => {
                const isIncoming = row.veteranId2 === profile.id;
                const otherName = isIncoming ? row.veteran1Name : row.veteran2Name;
                const otherAvatarUrl = isIncoming
                  ? row.veteran1AvatarUrl
                  : row.veteran2AvatarUrl;
                const canRespond = isIncoming && row.status === "pending";
                const canCancel = !isIncoming && row.status === "pending";

                return (
                  <li
                    key={row.id}
                    className="flex h-full flex-col rounded-lg border bg-card p-4 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <VeteranAvatar
                        fullName={otherName}
                        avatarUrl={otherAvatarUrl}
                        size="md"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p className="font-medium text-brand-brown">{otherName}</p>
                          <Badge variant="outline" className="shrink-0">
                            {connectionStatusLabel(row.status)}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {connectionTypeLabel(row.connectionType)}
                          {" · "}
                          {formatLocaleDateTime(row.createdAt, locale)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {isIncoming
                            ? t("user_connections.direction.incoming")
                            : t("user_connections.direction.outgoing")}
                        </p>
                      </div>
                    </div>
                    {canRespond ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          disabled={actingId === row.id}
                          onClick={() => void handleStatusUpdate(row.id, "accepted")}
                        >
                          {t("connections.actions.accept")}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={actingId === row.id}
                          onClick={() => void handleStatusUpdate(row.id, "rejected")}
                        >
                          {t("connections.actions.reject")}
                        </Button>
                      </div>
                    ) : null}
                    {canCancel ? (
                      <div className="mt-3">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={actingId === row.id}
                          onClick={() => void handleCancelRequest(row.id)}
                        >
                          {t("user_connections.cancel_request")}
                        </Button>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      ) : (
        <ConnectionSuggestionsPanel
          veteranId={profile.id}
          excludeVeteranIds={excludeVeteranIds}
          showHeader={false}
          onConnectionCreated={() => void loadConnections()}
        />
      )}
    </div>
  );
}
