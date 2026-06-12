import { useRef } from "react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { VeteransMapPanel } from "@/features/public/veterans/VeteransMapPanel";
import { VeteransListGrid } from "@/features/public/veterans/VeteransListGrid";
import { VeteransListToolbar } from "@/features/public/veterans/VeteransListToolbar";
import { useVeteransListPage } from "@/features/public/veterans/useVeteransListPage";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { SegmentToggle } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import "@/features/public/veterans/veteransPortal.css";

export function VeteransListPage() {
  const list = useVeteransListPage();
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, {}, [list.view, list.loading, list.items.length]);

  return (
    <>
      <PageMeta title={list.t("public.veterans.title")} description={list.t("public.veterans.description")} />
      <UserPortalPageShell
        rootRef={rootRef}
        eyebrow={list.t("public.veterans.eyebrow")}
        title={list.t("public.veterans.title")}
        description={list.t("public.veterans.description")}
        actions={
          <SegmentToggle
            variant="chrome"
            value={list.view}
            onChange={list.setView}
            options={list.viewOptions}
            ariaLabel={list.t("public.veterans.tabs.label")}
          />
        }
      >
        {list.view === "map" ? (
          <VeteransMapPanel onProvinceSelect={list.handleProvinceSelect} />
        ) : (
          <>
            <VeteransListToolbar
              t={list.t}
              input={list.input}
              setInput={list.setInput}
              handleSubmit={list.handleSubmit}
              units={list.units}
              regions={list.regions}
              periods={list.periods}
              unitId={list.unitId}
              regionId={list.regionId}
              periodId={list.periodId}
              statusFilter={list.statusFilter}
              hasFilters={list.hasFilters}
              updateFilter={list.updateFilter}
              updateStatusFilter={list.updateStatusFilter}
              clearFilters={list.clearFilters}
            />
            <VeteransListGrid
              t={list.t}
              items={list.items}
              loading={list.loading}
              loadingMore={list.loadingMore}
              hasMore={list.hasMore}
              totalCount={list.totalCount}
              serviceSummaries={list.serviceSummaries}
              loadMore={list.loadMore}
            />
          </>
        )}
      </UserPortalPageShell>
    </>
  );
}
