import { MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { CommunityDistributionMapCanvas } from "@/features/admin/dashboard/components/CommunityDistributionMapCanvas";
import { CommunityDistributionMapSidebar } from "@/features/admin/dashboard/components/CommunityDistributionMapSidebar";
import type { CommunityDistributionMapProps } from "@/features/admin/dashboard/components/communityDistributionMap.types";
import { useCommunityDistributionMap } from "@/features/admin/dashboard/components/useCommunityDistributionMap";

export function CommunityDistributionMap(props: CommunityDistributionMapProps) {
  const map = useCommunityDistributionMap(props);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b pb-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/10 p-1.5 text-primary">
            <MapPin className="size-4" />
          </div>
          <div className="flex flex-col gap-1">
            <CardTitle className="text-base">{props.labels.title}</CardTitle>
            {props.labels.description ? (
              <p className="text-sm text-muted-foreground">{props.labels.description}</p>
            ) : null}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="flex min-h-[480px] flex-col lg:flex-row">
          <CommunityDistributionMapSidebar
            metric={props.metric}
            onMetricChange={props.onMetricChange}
            selectedProvince={props.selectedProvince}
            onProvinceSelect={props.onProvinceSelect}
            loading={props.loading}
            formatNumber={props.formatNumber}
            labels={props.labels}
            hideMetricSelector={props.hideMetricSelector}
            resolvedTheme={map.resolvedTheme}
            totalCount={map.totalCount}
            topProvinces={map.topProvinces}
          />
          <CommunityDistributionMapCanvas
            geoJson={map.geoJson}
            metric={props.metric}
            maxCount={map.maxCount}
            selectedProvince={props.selectedProvince}
            loading={props.loading}
            labels={props.labels}
            geoJsonStyle={map.geoJsonStyle}
            onEachFeature={map.onEachFeature}
          />
          {props.rightPanel ? (
            <div className="flex w-full shrink-0 flex-col border-t bg-background lg:w-72 lg:border-t-0 lg:border-l xl:w-80">
              {props.rightPanel}
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
