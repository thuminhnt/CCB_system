import type { GeoJsonObject } from "geojson";
import type { Layer, PathOptions } from "leaflet";
import type { Feature } from "geojson";
import { GeoJSON, MapContainer, TileLayer } from "react-leaflet";
import {
  isFeatureCollection,
  VIETNAM_MAP_CENTER,
  VIETNAM_MAP_ZOOM,
} from "@/features/admin/dashboard/components/vietnamMapUtils";
import type { ProvinceDistributionMetric, SelectedProvince } from "@/features/admin/dashboard/dashboard.types";
import { ContentLoadingState } from "@/shared/ui";

type CommunityDistributionMapCanvasProps = {
  geoJson: GeoJsonObject | null;
  metric: ProvinceDistributionMetric;
  maxCount: number;
  selectedProvince: SelectedProvince | null;
  loading: boolean;
  labels: { loading: string };
  geoJsonStyle: (feature?: Feature) => PathOptions;
  onEachFeature: (feature: Feature, layer: Layer) => void;
};

export function CommunityDistributionMapCanvas({
  geoJson,
  metric,
  maxCount,
  selectedProvince,
  loading,
  labels,
  geoJsonStyle,
  onEachFeature,
}: CommunityDistributionMapCanvasProps) {
  return (
    <div className="relative min-h-[360px] flex-1">
      {geoJson && isFeatureCollection(geoJson) ? (
        <MapContainer
          center={VIETNAM_MAP_CENTER}
          zoom={VIETNAM_MAP_ZOOM}
          scrollWheelZoom={false}
          className="z-0 h-full min-h-[360px] w-full"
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
        <ContentLoadingState
          variant="plain"
          className="h-full min-h-[360px] text-sm text-muted-foreground"
          label={labels.loading}
        />
      )}
      {loading ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/20 backdrop-blur-[1px]">
          <ContentLoadingState variant="plain" label={labels.loading} spinnerClassName="size-5" />
        </div>
      ) : null}
    </div>
  );
}
