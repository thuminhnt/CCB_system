import type { ServiceHistory } from "@/features/admin/veterans/serviceHistory.types";

export const SERVICE_HISTORY_NONE = "__none__";

export type HistoryForm = {
  unitId: string;
  regionId: string;
  periodId: string;
  startYear: string;
  endYear: string;
  roleTitle: string;
  note: string;
};

export type HistoryFieldErrors = Partial<Record<keyof HistoryForm, string>>;

export const emptyHistoryForm: HistoryForm = {
  unitId: SERVICE_HISTORY_NONE,
  regionId: SERVICE_HISTORY_NONE,
  periodId: SERVICE_HISTORY_NONE,
  startYear: "",
  endYear: "",
  roleTitle: "",
  note: "",
};

export function formatServiceHistoryYearRange(row: ServiceHistory): string {
  return row.endYear != null ? `${row.startYear} – ${row.endYear}` : String(row.startYear);
}
