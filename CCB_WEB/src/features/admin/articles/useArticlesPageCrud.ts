import { useEffect, useState } from "react";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import {
  createArticle,
  deleteArticle,
  publishArticle,
  updateArticle,
} from "@/features/admin/articles/articlesService";
import {
  emptyArticleForm,
  NONE,
  toArticlePayload,
  type ArticleForm,
} from "@/features/admin/articles/articlesPage.constants";
import { validateArticleForm } from "@/features/admin/articles/articlesPageValidation";
import type { Article } from "@/features/admin/articles/article.types";
import { fetchTags } from "@/features/admin/tags/tagsService";
import type { Tag } from "@/features/admin/tags/tag.types";
import { tagNamesToIds } from "@/features/admin/tags/tagUtils";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export function useArticlesPageCrud(refresh: () => void | Promise<void>) {
  const { t } = useI18n();
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function loadTags() {
      try {
        const list = await fetchTags();
        if (!cancelled) setTags(list);
      } catch {
        if (!cancelled) setTags([]);
      }
    }
    void loadTags();
    return () => {
      cancelled = true;
    };
  }, []);

  const crud = useAdminCrudForm<ArticleForm, Article>({
    emptyForm: emptyArticleForm,
    validate: (form) => validateArticleForm(form, t),
    mapEntityToForm: (row) => ({
      title: row.title,
      content: row.content ?? "",
      excerpt: row.excerpt ?? "",
      imageUrl: row.imageUrl ?? "",
      isFeatured: row.isFeatured ?? false,
      featuredOrder: String(row.featuredOrder ?? 0),
      historicalEventId: row.historicalEventId ?? NONE,
      communityEventId: row.communityEventId ?? NONE,
      tagIds: tagNamesToIds(row.tags, tags),
    }),
    onCreate: async (form) => {
      await createArticle(toArticlePayload(form));
    },
    onUpdate: async (id, form) => {
      await updateArticle(id, toArticlePayload(form));
    },
    onDelete: async (id) => {
      await deleteArticle(id);
    },
    toastKeys: {
      createSuccess: "articles.create_success",
      saveSuccess: "articles.save_success",
      deleteSuccess: "articles.delete_success",
      createFailed: "articles.create_failed",
      saveFailed: "articles.save_failed",
      deleteFailed: "articles.delete_failed",
    },
    refresh,
  });

  const handlePublish = async (row: Article) => {
    try {
      await publishArticle(row.id);
      appToast.success("articles.publish_success");
      await refresh();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "articles.publish_failed"));
    }
  };

  const handleUnpublish = async (row: Article) => {
    try {
      await updateArticle(row.id, {
        title: row.title,
        content: row.content ?? null,
        historicalEventId: row.historicalEventId,
        communityEventId: row.communityEventId,
        tagIds: tagNamesToIds(row.tags, tags),
        status: "draft",
      });
      appToast.success("articles.unpublish_success");
      await refresh();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "articles.unpublish_failed"));
    }
  };

  return { crud, tags, handlePublish, handleUnpublish };
}
