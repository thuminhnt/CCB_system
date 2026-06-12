import { resolveMediaUrl } from "@/lib/mediaUrl";
import { pickEntityImageFiles } from "@/shared/media/EntityMediaGallery";
import { fetchMediaFiles } from "@/shared/media/mediaService";

const COVER_FETCH_CONCURRENCY = 6;

export async function fetchEntityCoverUrls(
  entityType: string,
  entityIds: string[]
): Promise<Record<string, string | null>> {
  const uniqueIds = [...new Set(entityIds.filter(Boolean))];
  const results: Record<string, string | null> = {};

  for (let index = 0; index < uniqueIds.length; index += COVER_FETCH_CONCURRENCY) {
    const batch = uniqueIds.slice(index, index + COVER_FETCH_CONCURRENCY);
    await Promise.all(
      batch.map(async (entityId) => {
        try {
          const files = await fetchMediaFiles({ entityType, entityId });
          const cover = pickEntityImageFiles(files)[0];
          results[entityId] = cover ? resolveMediaUrl(cover.fileUrl) : null;
        } catch {
          results[entityId] = null;
        }
      })
    );
  }

  return results;
}
