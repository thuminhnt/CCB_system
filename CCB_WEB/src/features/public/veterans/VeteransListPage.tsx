import { PageMeta } from "@/features/public/_shared/PageMeta";
import { VeteransMapPanel } from "@/features/public/veterans/VeteransMapPanel";
import { VeteransListGrid } from "@/features/public/veterans/VeteransListGrid";
import { VeteransListToolbar } from "@/features/public/veterans/VeteransListToolbar";
import { useVeteransListPage } from "@/features/public/veterans/useVeteransListPage";
import { SegmentToggle } from "@/shared/ui";
import "@/features/public/_shared/publicPages.css";

export function VeteransListPage() {
  const list = useVeteransListPage();

  return (
    <>
      <PageMeta title={list.t("public.veterans.title")} description={list.t("public.veterans.description")} />
      <div className="public-page">
        <div className="public-page__header">
          <h1 className="public-page__title">{list.t("public.veterans.title")}</h1>
          <p className="public-page__desc">{list.t("public.veterans.description")}</p>
          <div className="mt-5 flex justify-center">
            <SegmentToggle
              value={list.view}
              onChange={list.setView}
              options={list.viewOptions}
              ariaLabel={list.t("public.veterans.tabs.label")}
            />
          </div>
        </div>

        <div className="public-page__body max-w-5xl">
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
        </div>
      </div>
    </>
  );
}
