import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { UserSidebarTagChip } from "@/features/user/_shared/shell/userSidebar.types";

/** Map sidebar `tagId` (UUID) to tag name and match against `event.tags`. */
export function eventMatchesTag(
  event: HistoricalEvent,
  tagId: string | undefined,
  tagChips: UserSidebarTagChip[]
): boolean {
  if (!tagId) return true;
  const chip = tagChips.find((c) => c.id === tagId);
  if (!chip || chip.label === "all") return true;
  const name = chip.label;
  return event.tags.some((tag) => tag.toLowerCase() === name.toLowerCase());
}
