import { useEffect, useState } from "react";
import { fetchEntityMediaFilesMap } from "@/shared/media/entityMediaBatchService";
import type { MediaFile } from "@/shared/media/media.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

const HISTORICAL_EVENT_ENTITY = "historical_event";

export function useHistoryEventMedia(eventIds: string[]) {
  const { t } = useI18n();
  const [mediaByEventId, setMediaByEventId] = useState<Record<string, MediaFile[]>>({});
  const idsKey = eventIds.join(",");

  useEffect(() => {
    const uniqueIds = [...new Set(eventIds.filter(Boolean))];
    if (uniqueIds.length === 0) {
      setMediaByEventId({});
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        const { map, hadError } = await fetchEntityMediaFilesMap(
          HISTORICAL_EVENT_ENTITY,
          uniqueIds
        );
        if (cancelled) return;
        setMediaByEventId(map);
        if (hadError) {
          appToast.error(t("user_history.media_load_failed"));
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setMediaByEventId({});
          appToast.error(formatApiError(err, t, "user_history.media_load_failed"));
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [idsKey, t]);

  return mediaByEventId;
}
