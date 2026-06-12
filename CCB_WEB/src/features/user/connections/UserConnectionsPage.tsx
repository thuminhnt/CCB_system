import { useRef } from "react";
import { ConnectionSuggestionsPanel } from "@/features/admin/connections/ConnectionSuggestionsPanel";
import { UserConnectionsList } from "@/features/user/connections/UserConnectionsList";
import { UserConnectionsMissingProfile } from "@/features/user/connections/UserConnectionsMissingProfile";
import { useUserConnectionsPage } from "@/features/user/connections/useUserConnectionsPage";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { SegmentToggle } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import { Spinner } from "@/ui/spinner";

export function UserConnectionsPage() {
  const page = useUserConnectionsPage();
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, {}, [page.view, page.loading, page.sortedConnections.length, page.profileLoading]);

  if (page.profileLoading) {
    return (
      <div className="uc-portal-empty">
        <Spinner className="size-5" />
        <span className="sr-only">{page.t("common.loading")}</span>
      </div>
    );
  }

  if (page.profileMissing || !page.profile) {
    return <UserConnectionsMissingProfile t={page.t} />;
  }

  return (
    <UserPortalPageShell
      rootRef={rootRef}
      eyebrow={page.t("user_connections.eyebrow")}
      title={page.t("user_connections.title")}
      description={page.pageDescription}
      actions={
        <SegmentToggle
          variant="chrome"
          value={page.view}
          onChange={page.setView}
          options={page.viewOptions}
        />
      }
    >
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
        <div data-reveal>
          <ConnectionSuggestionsPanel
            veteranId={page.profile.id}
            excludeVeteranIds={page.excludeVeteranIds}
            showHeader={false}
            onConnectionCreated={() => void page.loadConnections()}
          />
        </div>
      )}
    </UserPortalPageShell>
  );
}
