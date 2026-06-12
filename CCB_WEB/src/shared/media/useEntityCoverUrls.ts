import { useEffect, useState } from "react";
import { fetchEntityCoverUrls } from "@/shared/media/entityCoverService";

export function useEntityCoverUrls(entityType: string, entityIds: string[]) {
  const [covers, setCovers] = useState<Record<string, string | null>>({});
  const idsKey = entityIds.join(",");

  useEffect(() => {
    if (entityIds.length === 0) {
      setCovers({});
      return;
    }

    let cancelled = false;
    void fetchEntityCoverUrls(entityType, entityIds).then((map) => {
      if (!cancelled) setCovers(map);
    });

    return () => {
      cancelled = true;
    };
  }, [entityType, idsKey]);

  return covers;
}
