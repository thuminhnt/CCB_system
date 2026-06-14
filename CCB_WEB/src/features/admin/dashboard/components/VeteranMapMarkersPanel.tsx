import { useEffect, useState } from "react";
import { fetchVeteransMap } from "@/features/admin/veterans/veteransService";
import type { VeteranMapMarker } from "@/features/admin/veterans/veteran.types";
import { useI18n } from "@/i18n/I18nProvider";
import { ContentLoadingState } from "@/shared/ui";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";

export function VeteranMapMarkersPanel() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [markers, setMarkers] = useState<VeteranMapMarker[]>([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    async function loadMarkers() {
      try {
        const items = await fetchVeteransMap();
        if (!cancelled) setMarkers(items);
      } catch (e: unknown) {
        if (!cancelled) {
          setMarkers([]);
          appToast.error(formatApiError(e, t, "dashboard.veteran_map.load_failed"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadMarkers();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const withCoords = markers.filter((m) =>
    m.regions.some((r) => r.coordinates && r.coordinates.trim())
  );

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{t("dashboard.veteran_map.title")}</CardTitle>
        <p className="text-sm text-muted-foreground">{t("dashboard.veteran_map.description")}</p>
      </CardHeader>
      <CardContent>
        {loading ? (
          <ContentLoadingState variant="plain" layout="inline" spinnerClassName="size-4" />
        ) : withCoords.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("dashboard.veteran_map.empty")}</p>
        ) : (
          <ul className="max-h-48 space-y-2 overflow-y-auto text-sm">
            {withCoords.slice(0, 20).map((v) => (
              <li key={v.id} className="rounded border px-2 py-1.5">
                <span className="font-medium">{v.fullName}</span>
                {v.hometown ? (
                  <span className="text-muted-foreground"> — {v.hometown}</span>
                ) : null}
                <span className="block text-xs text-muted-foreground">
                  {v.regions
                    .filter((r) => r.coordinates)
                    .map((r) => r.regionName)
                    .join(", ")}
                </span>
              </li>
            ))}
            {withCoords.length > 20 ? (
              <li className="text-xs text-muted-foreground">
                {t("dashboard.veteran_map.more", { count: withCoords.length - 20 })}
              </li>
            ) : null}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
