import { cn } from "@/lib/utils";
import { getMapLegendGradient } from "@/features/admin/dashboard/components/vietnamMapUtils";
import { COMMUNITY_MAP_METRIC_OPTIONS } from "@/features/admin/dashboard/components/communityDistributionMap.constants";
import type { CommunityDistributionMapProps } from "@/features/admin/dashboard/components/communityDistributionMap.types";
import { ContentLoadingState } from "@/shared/ui";

type CommunityDistributionMapSidebarProps = Pick<
  CommunityDistributionMapProps,
  | "metric"
  | "onMetricChange"
  | "selectedProvince"
  | "onProvinceSelect"
  | "loading"
  | "formatNumber"
  | "labels"
  | "hideMetricSelector"
> & {
  resolvedTheme: "light" | "dark";
  totalCount: number;
  topProvinces: NonNullable<CommunityDistributionMapProps["distribution"]>["items"];
};

export function CommunityDistributionMapSidebar({
  metric,
  onMetricChange,
  selectedProvince,
  onProvinceSelect,
  loading,
  formatNumber,
  labels,
  hideMetricSelector = false,
  resolvedTheme,
  totalCount,
  topProvinces,
}: CommunityDistributionMapSidebarProps) {
  return (
    <aside className="flex w-full flex-col gap-4 border-b bg-muted/20 p-4 lg:w-60 lg:border-b-0 lg:border-r">
      {hideMetricSelector ? (
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {labels.metricHometown}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {labels.sidebarTitle}
          </p>
          {COMMUNITY_MAP_METRIC_OPTIONS.map(({ id, icon: Icon, labelKey }) => (
            <button
              key={id}
              type="button"
              onClick={() => onMetricChange(id)}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                metric === id
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-transparent bg-background hover:bg-muted"
              )}
            >
              <Icon className="size-3.5 shrink-0" />
              <span>{labels[labelKey]}</span>
            </button>
          ))}
        </div>
      )}

      <div className="rounded-lg border bg-background p-3">
        <p className="text-xs text-muted-foreground">{labels.totalCount}</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums">
          {loading ? "--" : formatNumber(totalCount)}
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <p className="text-xs font-medium text-muted-foreground">{labels.topProvinces}</p>
        <ul className="flex flex-col gap-1.5">
          {loading ? (
            <li>
              <ContentLoadingState
                variant="plain"
                layout="inline"
                label={labels.loading}
                spinnerClassName="size-4"
              />
            </li>
          ) : topProvinces.length === 0 ? (
            <li className="text-sm text-muted-foreground">{labels.noData}</li>
          ) : (
            topProvinces.map((item) => (
              <li key={item.regionId}>
                <button
                  type="button"
                  onClick={() =>
                    onProvinceSelect(
                      selectedProvince?.regionId === item.regionId
                        ? null
                        : { regionId: item.regionId, regionName: item.regionName }
                    )
                  }
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-md px-1 py-0.5 text-sm transition-colors hover:bg-muted",
                    selectedProvince?.regionId === item.regionId && "bg-primary/10 text-primary"
                  )}
                >
                  <span className="truncate text-left">{item.regionName}</span>
                  <span className="shrink-0 font-medium tabular-nums">
                    {formatNumber(item.count)}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{labels.legendLow}</span>
          <span>{labels.legendHigh}</span>
        </div>
        <div
          className="h-2 rounded-full"
          style={{ background: getMapLegendGradient(resolvedTheme) }}
        />
      </div>
    </aside>
  );
}
