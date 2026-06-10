import { useEffect, useMemo, useState } from "react";
import type { Feature, GeoJsonObject } from "geojson";
import type { Layer, PathOptions } from "leaflet";
import { useTheme } from "@/theme/ThemeProvider";
import type { CommunityDistributionMapProps } from "@/features/admin/dashboard/components/communityDistributionMap.types";
import {
  buildProvinceCountMap,
  getFeatureShapeName,
  getHeatColor,
  getMapStrokeColor,
  getProvinceCount,
  getProvinceItem,
  normalizeRegionName,
} from "@/features/admin/dashboard/components/vietnamMapUtils";

export function useCommunityDistributionMap({
  selectedProvince,
  onProvinceSelect,
  distribution,
  loading,
  formatNumber,
  labels,
}: Pick<
  CommunityDistributionMapProps,
  | "selectedProvince"
  | "onProvinceSelect"
  | "distribution"
  | "loading"
  | "formatNumber"
  | "labels"
>) {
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
    () => [...(distribution?.items ?? [])].sort((a, b) => b.count - a.count).slice(0, 8),
    [distribution?.items]
  );

  const totalCount = useMemo(
    () => (distribution?.items ?? []).reduce((sum, item) => sum + item.count, 0),
    [distribution?.items]
  );

  const selectedNormalizedName = useMemo(
    () => (selectedProvince ? normalizeRegionName(selectedProvince.regionName) : null),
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
      const isSame = selectedProvince?.regionId === item.regionId;
      onProvinceSelect(
        isSame ? null : { regionId: item.regionId, regionName: item.regionName }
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

  return {
    resolvedTheme,
    geoJson,
    topProvinces,
    totalCount,
    maxCount,
    geoJsonStyle,
    onEachFeature,
  };
}
