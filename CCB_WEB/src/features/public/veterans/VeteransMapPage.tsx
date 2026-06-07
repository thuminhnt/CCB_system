import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { PublicLayout } from "@/features/public/_shared/PublicLayout";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchVeteransMap } from "@/features/admin/veterans/veteransService";
import type { VeteranMapMarker } from "@/features/admin/veterans/veteran.types";
import {
  VIETNAM_MAP_CENTER,
  VIETNAM_MAP_ZOOM,
} from "@/features/admin/dashboard/components/vietnamMapUtils";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import "@/features/public/_shared/publicPages.css";

type MapPoint = {
  veteranId: string;
  fullName: string;
  hometown?: string | null;
  lat: number;
  lng: number;
  regionName: string;
};

function parseCoordinates(raw?: string | null): [number, number] | null {
  if (!raw?.trim()) return null;
  const parts = raw.split(",").map((s) => parseFloat(s.trim()));
  if (parts.length >= 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return [parts[0], parts[1]];
  }
  return null;
}

function toMapPoints(markers: VeteranMapMarker[]): MapPoint[] {
  const points: MapPoint[] = [];
  for (const v of markers) {
    for (const region of v.regions) {
      const coords = parseCoordinates(region.coordinates);
      if (!coords) continue;
      points.push({
        veteranId: v.id,
        fullName: v.fullName,
        hometown: v.hometown,
        lat: coords[0],
        lng: coords[1],
        regionName: region.regionName,
      });
    }
  }
  return points;
}

export function VeteransMapPage() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState<MapPoint[]>([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchVeteransMap()
      .then((markers) => {
        if (!cancelled) setPoints(toMapPoints(markers));
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setPoints([]);
          appToast.error(formatApiError(e, t, "public.veterans_map.load_failed"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  const center = useMemo(() => {
    if (points.length === 0) return VIETNAM_MAP_CENTER;
    const lat = points.reduce((s, p) => s + p.lat, 0) / points.length;
    const lng = points.reduce((s, p) => s + p.lng, 0) / points.length;
    return [lat, lng] as [number, number];
  }, [points]);

  return (
    <PublicLayout>
      <PageMeta title={t("public.veterans_map.title")} description={t("public.veterans_map.description")} />
      <div className="public-page">
        <div className="public-page__header">
          <p className="public-page__eyebrow">{t("public.veterans_map.eyebrow")}</p>
          <h1 className="public-page__title">{t("public.veterans_map.title")}</h1>
          <p className="public-page__desc">{t("public.veterans_map.description")}</p>
          <Link to="/veterans" className="mt-4 inline-block text-sm text-brand-red hover:underline">
            {t("public.veterans.back_list")}
          </Link>
        </div>
        <div className="public-page__body">
          {loading ? (
            <p className="public-empty">{t("common.loading")}</p>
          ) : points.length === 0 ? (
            <p className="public-empty">{t("public.veterans_map.empty")}</p>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-brand-red/15 shadow-lg">
              <MapContainer
                center={center}
                zoom={points.length === 1 ? 8 : VIETNAM_MAP_ZOOM}
                className="h-[28rem] w-full leaflet-container"
                scrollWheelZoom
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {points.map((p, i) => (
                  <CircleMarker
                    key={`${p.veteranId}-${p.regionName}-${i}`}
                    center={[p.lat, p.lng]}
                    radius={8}
                    pathOptions={{ color: "#8B1E1E", fillColor: "#C41E3A", fillOpacity: 0.75 }}
                  >
                    <Popup>
                      <Link to={`/veterans/${p.veteranId}`} className="font-medium text-brand-red">
                        {p.fullName}
                      </Link>
                      {p.hometown ? <p className="text-xs">{p.hometown}</p> : null}
                      <p className="text-xs text-muted-foreground">{p.regionName}</p>
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
