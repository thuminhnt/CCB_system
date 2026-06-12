import { useRef } from "react";
import { ConnectionSuggestionsPanel } from "@/features/admin/connections/ConnectionSuggestionsPanel";
import { UserConnectionsList } from "@/features/user/connections/UserConnectionsList";
import { UserConnectionsMissingProfile } from "@/features/user/connections/UserConnectionsMissingProfile";
import { useUserConnectionsPage } from "@/features/user/connections/useUserConnectionsPage";
import { VeteranPortalPageShell } from "@/features/veteran/_shared/shell/VeteranPortalPageShell";
import { SegmentToggle } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import { Spinner } from "@/ui/spinner";
import "@/features/user/_shared/portal/userPortalPages.css";

export function UserConnectionsPage() {
  const page = useUserConnectionsPage();
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, {}, [page.view, page.loading, page.sortedConnections.length, page.profileLoading]);

  if (page.profileLoading) {
    return (
      <div className="vcb-portal-empty min-h-[50vh]">
        <Spinner className="size-5" />
        <span className="sr-only">{page.t("common.loading")}</span>
      </div>
    );
  }

  if (page.profileMissing || !page.profile) {
    return <UserConnectionsMissingProfile t={page.t} />;
  }

  return (
    <VeteranPortalPageShell
      rootRef={rootRef}
      eyebrow={page.t("veteran_portal.eyebrow")}
      title={page.t("user_connections.title")}
      description={page.pageDescription}
      actions={
        <SegmentToggle
          value={page.view}
          onChange={page.setView}
          options={page.viewOptions}
        />
      }
    >
      <div className="vcb-connections-layout">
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
          <div className="vcb-suggestions-panel" data-reveal>
            <ConnectionSuggestionsPanel
              veteranId={page.profile.id}
              excludeVeteranIds={page.excludeVeteranIds}
              showHeader={false}
              onConnectionCreated={() => void page.loadConnections()}
            />
          </div>
        )}
      </div>
    </VeteranPortalPageShell>
  );
}
