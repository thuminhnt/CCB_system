import type { ArticleForm } from "@/features/admin/articles/articlesPage.constants";

type TranslateFn = (key: string) => string;

export function validateArticleForm(
  form: ArticleForm,
  t: TranslateFn
): Partial<Record<keyof ArticleForm, string>> {
  const errs: Partial<Record<keyof ArticleForm, string>> = {};
  if (!form.title.trim()) errs.title = t("validation.title_required");
  if (!form.content.trim()) errs.content = t("validation.content_required");
  return errs;
}
