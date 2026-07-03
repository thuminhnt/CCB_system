import { useEffect, useState } from "react";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { pickEntityImageFiles } from "@/shared/media/EntityMediaGallery";
import { fetchMediaFiles } from "@/shared/media/mediaService";

const GALLERY_FETCH_CONCURRENCY = 6;

export async function fetchEntityGalleryUrls(
  entityType: string,
  entityIds: string[]
): Promise<Record<string, string[]>> {
  const uniqueIds = [...new Set(entityIds.filter(Boolean))];
  const results: Record<string, string[]> = {};

  for (let index = 0; index < uniqueIds.length; index += GALLERY_FETCH_CONCURRENCY) {
    const batch = uniqueIds.slice(index, index + GALLERY_FETCH_CONCURRENCY);
    await Promise.all(
      batch.map(async (entityId) => {
        try {
          const files = await fetchMediaFiles({ entityType, entityId });
          results[entityId] = pickEntityImageFiles(files).map(
            (file) => resolveMediaUrl(file.fileUrl) ?? file.fileUrl
          );
        } catch {
          results[entityId] = [];
        }
      })
    );
  }

  return results;
}

export function useEntityGalleryUrls(entityType: string, entityIds: string[]) {
  const [galleries, setGalleries] = useState<Record<string, string[]>>({});
  const idsKey = entityIds.join(",");

  useEffect(() => {
    if (entityIds.length === 0) {
      setGalleries({});
      return;
    }

    let cancelled = false;
    void fetchEntityGalleryUrls(entityType, entityIds).then((map) => {
      if (!cancelled) setGalleries(map);
    });

    return () => {
      cancelled = true;
    };
  }, [entityType, idsKey]);

  return galleries;
}
