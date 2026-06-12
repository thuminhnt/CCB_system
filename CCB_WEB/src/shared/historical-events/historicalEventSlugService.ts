import { fetchHistoricalEventById } from "@/features/admin/historical-events/historicalEventsService";

const SLUG_FETCH_CONCURRENCY = 6;

export async function fetchHistoricalEventSlugs(
  eventIds: string[]
): Promise<Record<string, string | null>> {
  const uniqueIds = [...new Set(eventIds.filter(Boolean))];
  const results: Record<string, string | null> = {};

  for (let index = 0; index < uniqueIds.length; index += SLUG_FETCH_CONCURRENCY) {
    const batch = uniqueIds.slice(index, index + SLUG_FETCH_CONCURRENCY);
    await Promise.all(
      batch.map(async (eventId) => {
        try {
          const event = await fetchHistoricalEventById(eventId);
          results[eventId] = event.slug;
        } catch {
          results[eventId] = null;
        }
      })
    );
  }

  return results;
}
