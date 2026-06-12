import type { ServiceHistory } from "@/features/admin/veterans/serviceHistory.types";

export type VeteranServiceLine = {
  id: string;
  label: string;
  years: string;
};

function formatYearRange(start: number, end?: number | null) {
  if (end && end !== start) {
    return `${start} — ${end}`;
  }
  return String(start);
}

export function mapVeteranServiceLines(history: ServiceHistory[]): VeteranServiceLine[] {
  return history.map((row) => ({
    id: row.id,
    label: [row.unitName, row.periodName].filter(Boolean).join(" — "),
    years: formatYearRange(row.startYear, row.endYear),
  }));
}
