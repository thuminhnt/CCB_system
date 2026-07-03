import type { CommunityAppealForm } from "@/features/admin/community-appeals/communityAppealsPage.constants";

type TranslateFn = (key: string) => string;

export function validateCommunityAppealForm(
  form: CommunityAppealForm,
  t: TranslateFn
): Partial<Record<keyof CommunityAppealForm, string>> {
  const errs: Partial<Record<keyof CommunityAppealForm, string>> = {};
  if (!form.title.trim()) errs.title = t("validation.title_required");
  if (!form.content.trim()) errs.content = t("validation.content_required");
  return errs;
}
