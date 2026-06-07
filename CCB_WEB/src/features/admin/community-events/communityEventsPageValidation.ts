import { fromDatetimeLocalValue } from "@/lib/dateTimeForm";
import type { CommunityEventForm } from "@/features/admin/community-events/communityEventsPage.constants";

type TranslateFn = (key: string) => string;

export function validateCommunityEventForm(
  form: CommunityEventForm,
  t: TranslateFn,
  mode: "create" | "edit" = "create"
): Partial<Record<keyof CommunityEventForm, string>> {
  const errs: Partial<Record<keyof CommunityEventForm, string>> = {};
  if (!form.title.trim()) errs.title = t("validation.title_required");
  if (!form.eventType) errs.eventType = t("validation.required");
  if (!form.eventDate) errs.eventDate = t("validation.required");
  if (mode === "create" && form.eventDate) {
    if (new Date(fromDatetimeLocalValue(form.eventDate)) <= new Date()) {
      errs.eventDate = t("validation.event_date_future");
    }
  }
  return errs;
}
