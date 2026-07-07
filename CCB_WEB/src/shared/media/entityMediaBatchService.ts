import { fetchMediaFiles } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";

const MEDIA_FETCH_CONCURRENCY = 6;

export type EntityMediaFilesMapResult = {
  map: Record<string, MediaFile[]>;
  hadError: boolean;
};

export async function fetchEntityMediaFilesMap(
  entityType: string,
  entityIds: string[]
): Promise<EntityMediaFilesMapResult> {
  const uniqueIds = [...new Set(entityIds.filter(Boolean))];
  const map: Record<string, MediaFile[]> = {};
  let hadError = false;

  for (let index = 0; index < uniqueIds.length; index += MEDIA_FETCH_CONCURRENCY) {
    const batch = uniqueIds.slice(index, index + MEDIA_FETCH_CONCURRENCY);
    await Promise.all(
      batch.map(async (entityId) => {
        try {
          map[entityId] = await fetchMediaFiles({ entityType, entityId });
        } catch {
          hadError = true;
          map[entityId] = [];
        }
      })
    );
  }

  return { map, hadError };
}
