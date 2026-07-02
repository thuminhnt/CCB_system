import { useRef } from "react";
import { ConnectionSuggestionsPanel } from "@/features/admin/connections/ConnectionSuggestionsPanel";
import { UserConnectionsList } from "@/features/user/connections/UserConnectionsList";
import { UserConnectionsMissingProfile } from "@/features/user/connections/UserConnectionsMissingProfile";
import { useUserConnectionsPage } from "@/features/user/connections/useUserConnectionsPage";
import { VeteranPortalPageShell } from "@/features/veteran/_shared/shell/VeteranPortalPageShell";
import { ContentLoadingState } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import "@/features/user/_shared/portal/userPortalPages.css";

export function UserConnectionsPage() {
  const page = useUserConnectionsPage();
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, {}, [page.loading, page.sortedConnections.length, page.profileLoading]);

  if (page.profileLoading) {
    return <ContentLoadingState variant="veteran-portal" className="min-h-[50vh]" />;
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
    >
      <div className="vcb-connections-layout">
        <div className="vcb-connections-main">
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
        </div>

        <aside className="vcb-suggestions-panel" data-reveal>
          <div className="vcb-suggestions-panel__header">
            <h2 className="vcb-suggestions-panel__title">
              {page.t("connections.suggestions.title")}
            </h2>
            <p className="vcb-suggestions-panel__hint">
              {page.t("connections.suggestions.auto_hint")}
            </p>
          </div>
          <ConnectionSuggestionsPanel
            veteranId={page.profile.id}
            excludeVeteranIds={page.excludeVeteranIds}
            showHeader={false}
            onConnectionCreated={() => void page.loadConnections()}
            listGridClassName="vcb-suggestions-grid"
          />
        </aside>
      </div>
    </VeteranPortalPageShell>
  );
}
