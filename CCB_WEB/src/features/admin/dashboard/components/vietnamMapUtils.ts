import type { ProvinceDistributionItem } from "@/features/admin/dashboard/dashboard.types";
import type { Feature, FeatureCollection, GeoJsonObject } from "geojson";

export function normalizeRegionName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/[–—-]/g, " ")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildProvinceCountMap(items: ProvinceDistributionItem[]) {
  const map = new Map<string, ProvinceDistributionItem>();
  for (const item of items) {
    map.set(normalizeRegionName(item.regionName), item);
  }
  return map;
}

export function getProvinceItem(
  shapeName: string | undefined,
  countMap: Map<string, ProvinceDistributionItem>
) {
  if (!shapeName) return undefined;
  return countMap.get(normalizeRegionName(shapeName));
}

export function getProvinceCount(
  shapeName: string | undefined,
  countMap: Map<string, ProvinceDistributionItem>
) {
  return getProvinceItem(shapeName, countMap)?.count ?? 0;
}

export function getHeatColor(value: number, max: number): string {
  if (value <= 0) return "#e2e8f0";
  if (max <= 0) return "#e2e8f0";
  const ratio = Math.min(1, value / max);
  const hue = 152;
  const saturation = 55 + ratio * 25;
  const lightness = 88 - ratio * 38;
  return `hsl(${hue} ${saturation}% ${lightness}%)`;
}

export function getFeatureShapeName(feature: Feature): string | undefined {
  const props = feature.properties as Record<string, unknown> | null;
  if (!props) return undefined;
  const shapeName = props.shapeName;
  return typeof shapeName === "string" ? shapeName : undefined;
}

export function isFeatureCollection(value: GeoJsonObject): value is FeatureCollection {
  return value.type === "FeatureCollection" && Array.isArray((value as FeatureCollection).features);
}

export const VIETNAM_MAP_CENTER: [number, number] = [16.0, 107.5];
export const VIETNAM_MAP_ZOOM = 5.5;
