import { useEffect, useMemo, useState } from "react";
import type { Feature, GeoJsonObject } from "geojson";
import { MapPin, Users, Building2, CalendarDays } from "lucide-react";
import { GeoJSON, MapContainer, TileLayer } from "react-leaflet";
import type { PathOptions, Layer } from "leaflet";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { cn } from "@/lib/utils";
import { useTheme } from "@/theme/ThemeProvider";
import {
  buildProvinceCountMap,
  getFeatureShapeName,
  getHeatColor,
  getMapLegendGradient,
  getMapStrokeColor,
  getProvinceCount,
  getProvinceItem,
  isFeatureCollection,
  normalizeRegionName,
  VIETNAM_MAP_CENTER,
  VIETNAM_MAP_ZOOM,
} from "@/features/admin/dashboard/components/vietnamMapUtils";
import type {
  ProvinceDistribution,
  ProvinceDistributionMetric,
  SelectedProvince,
} from "@/features/admin/dashboard/dashboard.types";

type CommunityDistributionMapProps = {
  metric: ProvinceDistributionMetric;
  onMetricChange: (metric: ProvinceDistributionMetric) => void;
  selectedProvince: SelectedProvince | null;
  onProvinceSelect: (province: SelectedProvince | null) => void;
  distribution: ProvinceDistribution | null;
  loading: boolean;
  formatNumber: (value: number) => string;
  labels: {
    title: string;
    description: string;
    metricHometown: string;
    metricUnit: string;
    metricEvents: string;
    sidebarTitle: string;
    totalCount: string;
    topProvinces: string;
    noData: string;
    loading: string;
    legendLow: string;
    legendHigh: string;
    tooltipCount: string;
    clickHint: string;
  };
};

const METRIC_OPTIONS: {
  id: ProvinceDistributionMetric;
  icon: typeof Users;
  labelKey: "metricHometown" | "metricUnit" | "metricEvents";
}[] = [
  { id: "hometown", icon: Users, labelKey: "metricHometown" },
  { id: "unit", icon: Building2, labelKey: "metricUnit" },
  { id: "events", icon: CalendarDays, labelKey: "metricEvents" },
];

export function CommunityDistributionMap({
  metric,
  onMetricChange,
  selectedProvince,
  onProvinceSelect,
  distribution,
  loading,
  formatNumber,
  labels,
}: CommunityDistributionMapProps) {
  const { resolvedTheme } = useTheme();
  const [geoJson, setGeoJson] = useState<GeoJsonObject | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/geo/vietnam-provinces.geojson");
        const data = (await res.json()) as GeoJsonObject;
        if (!cancelled) setGeoJson(data);
      } catch {
        if (!cancelled) setGeoJson(null);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const countMap = useMemo(
    () => buildProvinceCountMap(distribution?.items ?? []),
    [distribution?.items]
  );

  const maxCount = useMemo(
    () => Math.max(0, ...(distribution?.items.map((item) => item.count) ?? [0])),
    [distribution?.items]
  );

  const topProvinces = useMemo(
    () =>
      [...(distribution?.items ?? [])]
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
    [distribution?.items]
  );

  const totalCount = useMemo(
    () => (distribution?.items ?? []).reduce((sum, item) => sum + item.count, 0),
    [distribution?.items]
  );

  const selectedNormalizedName = useMemo(
    () =>
      selectedProvince ? normalizeRegionName(selectedProvince.regionName) : null,
    [selectedProvince]
  );

  const geoJsonStyle = useMemo(() => {
    return (feature?: Feature): PathOptions => {
      const shapeName = getFeatureShapeName(feature as Feature);
      const count = getProvinceCount(shapeName, countMap);
      const isSelected =
        selectedNormalizedName != null &&
        shapeName != null &&
        normalizeRegionName(shapeName) === selectedNormalizedName;
      return {
        fillColor: getHeatColor(count, maxCount, resolvedTheme),
        weight: isSelected ? 3 : 1,
        opacity: 1,
        color: getMapStrokeColor(isSelected, resolvedTheme),
        fillOpacity: loading ? 0.35 : isSelected ? 0.95 : 0.82,
      };
    };
  }, [countMap, loading, maxCount, resolvedTheme, selectedNormalizedName]);

  const handleProvinceClick = useMemo(() => {
    return (shapeName: string | undefined) => {
      const item = getProvinceItem(shapeName, countMap);
      if (!item) return;
      const isSame =
        selectedProvince?.regionId === item.regionId;
      onProvinceSelect(
        isSame
          ? null
          : { regionId: item.regionId, regionName: item.regionName }
      );
    };
  }, [countMap, onProvinceSelect, selectedProvince?.regionId]);

  const onEachFeature = useMemo(() => {
    return (feature: Feature, layer: Layer) => {
      const shapeName = getFeatureShapeName(feature);
      const count = getProvinceCount(shapeName, countMap);
      layer.bindTooltip(
        `<strong>${shapeName ?? ""}</strong><br/>${labels.tooltipCount}: ${formatNumber(count)}<br/><span style="opacity:0.8;font-size:11px">${labels.clickHint}</span>`,
        { sticky: true }
      );
      layer.on("click", () => handleProvinceClick(shapeName));
    };
  }, [countMap, formatNumber, handleProvinceClick, labels.clickHint, labels.tooltipCount]);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b pb-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/10 p-1.5 text-primary">
            <MapPin className="size-4" />
          </div>
          <div className="flex flex-col gap-1">
            <CardTitle className="text-base">{labels.title}</CardTitle>
            <p className="text-sm text-muted-foreground">{labels.description}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="flex min-h-[480px] flex-col lg:flex-row">
          <aside className="flex w-full flex-col gap-4 border-b bg-muted/20 p-4 lg:w-60 lg:border-b-0 lg:border-r">
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {labels.sidebarTitle}
              </p>
              {METRIC_OPTIONS.map(({ id, icon: Icon, labelKey }) => (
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

            <div className="rounded-lg border bg-background p-3">
              <p className="text-xs text-muted-foreground">{labels.totalCount}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">
                {loading ? "--" : formatNumber(totalCount)}
              </p>
            </div>

            <div className="flex flex-1 flex-col gap-2">
              <p className="text-xs font-medium text-muted-foreground">
                {labels.topProvinces}
              </p>
              <ul className="flex flex-col gap-1.5">
                {loading ? (
                  <li className="text-sm text-muted-foreground">{labels.loading}</li>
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
                              : {
                                  regionId: item.regionId,
                                  regionName: item.regionName,
                                }
                          )
                        }
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-md px-1 py-0.5 text-sm transition-colors hover:bg-muted",
                          selectedProvince?.regionId === item.regionId &&
                            "bg-primary/10 text-primary"
                        )}
                      >
                        <span className="truncate text-left">
                          {item.regionName}
                        </span>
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

          <div className="relative min-h-[360px] flex-1">
            {geoJson && isFeatureCollection(geoJson) ? (
              <MapContainer
                center={VIETNAM_MAP_CENTER}
                zoom={VIETNAM_MAP_ZOOM}
                scrollWheelZoom={false}
                className="h-full min-h-[360px] w-full z-0"
                attributionControl={false}
              >
                <TileLayer url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png" />
                <GeoJSON
                  key={`${metric}-${maxCount}-${selectedProvince?.regionId ?? "none"}-${loading ? "loading" : "ready"}`}
                  data={geoJson}
                  style={geoJsonStyle}
                  onEachFeature={onEachFeature}
                />
              </MapContainer>
            ) : (
              <div className="flex h-full min-h-[360px] items-center justify-center text-sm text-muted-foreground">
                {labels.loading}
              </div>
            )}
            {loading ? (
              <div className="pointer-events-none absolute inset-0 bg-background/20 backdrop-blur-[1px]" />
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
