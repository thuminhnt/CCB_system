import type { VeteranParticipation } from "@/features/admin/veterans/veteransService";

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseEventDay(iso: string): string {
  return toDateKey(new Date(iso));
}

export function groupParticipationByDay(items: VeteranParticipation[]) {
  const map = new Map<string, VeteranParticipation[]>();
  for (const item of items) {
    if (item.status === "cancelled") continue;
    const key = parseEventDay(item.eventDate);
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }
  return map;
}

/** Lưới tháng — tuần bắt đầu thứ Hai. */
export function buildMonthGrid(year: number, month: number): (Date | null)[] {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const mondayOffset = (first.getDay() + 6) % 7;
  const cells: (Date | null)[] = [];

  for (let i = 0; i < mondayOffset; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

export const WEEKDAY_KEYS = [
  "veteran_home.weekdays.mon",
  "veteran_home.weekdays.tue",
  "veteran_home.weekdays.wed",
  "veteran_home.weekdays.thu",
  "veteran_home.weekdays.fri",
  "veteran_home.weekdays.sat",
  "veteran_home.weekdays.sun",
] as const;
