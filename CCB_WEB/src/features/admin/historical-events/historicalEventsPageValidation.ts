import type { HistoricalEventForm } from "@/features/admin/historical-events/historicalEventsPage.constants";

type TranslateFn = (key: string) => string;

export function validateHistoricalEventForm(
  form: HistoricalEventForm,
  t: TranslateFn
): Partial<Record<keyof HistoricalEventForm, string>> {
  const errs: Partial<Record<keyof HistoricalEventForm, string>> = {};
  if (!form.title.trim()) errs.title = t("validation.title_required");
  const start = Number(form.yearStart);
  const end = form.yearEnd.trim() ? Number(form.yearEnd) : null;
  if (!form.yearStart.trim() || Number.isNaN(start)) {
    errs.yearStart = t("validation.year_invalid");
  }
  if (form.yearEnd.trim() && Number.isNaN(end)) {
    errs.yearEnd = t("validation.year_invalid");
  }
  if (
    !errs.yearStart &&
    !errs.yearEnd &&
    end !== null &&
    !Number.isNaN(start) &&
    start > end
  ) {
    errs.yearEnd = t("validation.year_range");
  }
  return errs;
}
