import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { ProvinceDetailEventsList } from "@/features/admin/dashboard/components/ProvinceDetailEventsList";
import { ProvinceDetailFiltersBar } from "@/features/admin/dashboard/components/ProvinceDetailFiltersBar";
import { ProvinceDetailVeteransList } from "@/features/admin/dashboard/components/ProvinceDetailVeteransList";
import type { ProvinceDetailPanelProps } from "@/features/admin/dashboard/components/provinceDetailPanel.types";
import { provinceDetailPanelTitle } from "@/features/admin/dashboard/components/provinceDetailPanel.utils";
import { ContentLoadingState } from "@/shared/ui";

export type { ProvinceDetailPanelLabels } from "@/features/admin/dashboard/components/provinceDetailPanel.types";

export function ProvinceDetailPanel({
  metric,
  selectedProvince,
  detail,
  filters,
  onFiltersChange,
  loading,
  locale,
  formatNumber,
  labels,
}: ProvinceDetailPanelProps) {
  const title = provinceDetailPanelTitle(metric, labels);

  return (
    <Card className="h-full">
      <CardHeader className="border-b pb-4">
        <CardTitle className="text-base">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {selectedProvince
            ? `${labels.description} ${selectedProvince.regionName}`
            : labels.selectProvince}
        </p>
      </CardHeader>
      <CardContent className="flex max-h-[520px] flex-col gap-4 overflow-hidden p-4">
        {selectedProvince ? (
          <>
            <ProvinceDetailFiltersBar
              metric={metric}
              detail={detail}
              filters={filters}
              onFiltersChange={onFiltersChange}
              formatNumber={formatNumber}
              labels={labels}
            />

            <div className="min-h-0 flex-1 overflow-y-auto">
              {loading ? (
                <ContentLoadingState variant="plain" className="py-8" label={labels.loading} />
              ) : metric === "events" ? (
                <ProvinceDetailEventsList
                  detail={detail}
                  locale={locale}
                  formatNumber={formatNumber}
                  labels={labels}
                />
              ) : (
                <ProvinceDetailVeteransList metric={metric} detail={detail} labels={labels} />
              )}
            </div>
          </>
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">{labels.selectProvince}</p>
        )}
      </CardContent>
    </Card>
  );
}
