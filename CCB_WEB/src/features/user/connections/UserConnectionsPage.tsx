import { ConnectionSuggestionsPanel } from "@/features/admin/connections/ConnectionSuggestionsPanel";
import { UserConnectionsList } from "@/features/user/connections/UserConnectionsList";
import { UserConnectionsMissingProfile } from "@/features/user/connections/UserConnectionsMissingProfile";
import { useUserConnectionsPage } from "@/features/user/connections/useUserConnectionsPage";
import { PageViewHeader, SegmentToggle } from "@/shared/ui";

export function UserConnectionsPage() {
  const page = useUserConnectionsPage();

  if (page.profileLoading) {
    return <p className="text-sm text-muted-foreground">{page.t("common.loading")}</p>;
  }

  if (page.profileMissing || !page.profile) {
    return <UserConnectionsMissingProfile t={page.t} />;
  }

  return (
    <div className="w-full">
      <PageViewHeader
        title={page.t("user_connections.title")}
        description={page.pageDescription}
        actions={
          <SegmentToggle value={page.view} onChange={page.setView} options={page.viewOptions} />
        }
      />

      {page.view === "connections" ? (
        <UserConnectionsList
          t={page.t}
          locale={page.locale}
          profile={page.profile}
          loading={page.loading}
          statusFilter={page.statusFilter}
          setStatusFilter={page.setStatusFilter}
          sortedConnections={page.sortedConnections}
          actingId={page.actingId}
          handleStatusUpdate={page.handleStatusUpdate}
          handleCancelRequest={page.handleCancelRequest}
        />
      ) : (
        <ConnectionSuggestionsPanel
          veteranId={page.profile.id}
          excludeVeteranIds={page.excludeVeteranIds}
          showHeader={false}
          onConnectionCreated={() => void page.loadConnections()}
        />
      )}
    </div>
  );
}
