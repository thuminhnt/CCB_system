import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  FormField,
  adminActionsColumn,
} from "@/features/admin/_shared/crud";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { Badge } from "@/ui/badge";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { useArticlesList } from "@/features/admin/articles/useArticlesList";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import {
  createArticle,
  deleteArticle,
  publishArticle,
  updateArticle,
} from "@/features/admin/articles/articlesService";
import { fetchCommunityEvents } from "@/features/admin/community-events/communityEventsService";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import { ARTICLE_STATUSES, type Article } from "@/features/admin/articles/article.types";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";

const NONE = "__none__";

type ArticleForm = {
  title: string;
  content: string;
  historicalEventId: string;
  communityEventId: string;
};

const emptyForm: ArticleForm = {
  title: "",
  content: "",
  historicalEventId: NONE,
  communityEventId: NONE,
};

function toPayload(form: ArticleForm) {
  return {
    title: form.title.trim(),
    content: form.content.trim() || null,
    historicalEventId:
      form.historicalEventId === NONE ? null : form.historicalEventId,
    communityEventId:
      form.communityEventId === NONE ? null : form.communityEventId,
  };
}

export function ArticlesPage() {
  const { t } = useI18n();
  const list = useArticlesList();

  const [historicalEvents, setHistoricalEvents] = useState<HistoricalEvent[]>([]);
  const [communityEvents, setCommunityEvents] = useState<CommunityEvent[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [he, ce] = await Promise.all([
          fetchHistoricalEvents({ page: 1, pageSize: 200 }),
          fetchCommunityEvents({ page: 1, pageSize: 200 }),
        ]);
        if (!cancelled) {
          setHistoricalEvents(he.data);
          setCommunityEvents(ce.data);
        }
      } catch {
        if (!cancelled) {
          setHistoricalEvents([]);
          setCommunityEvents([]);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const crud = useAdminCrudForm<ArticleForm, Article>({
    emptyForm,
    validate: (form) => {
      const errs: Partial<Record<keyof ArticleForm, string>> = {};
      if (!form.title.trim()) errs.title = t("validation.title_required");
      if (!form.content.trim()) errs.content = t("validation.content_required");
      return errs;
    },
    mapEntityToForm: (row) => ({
      title: row.title,
      content: row.content ?? "",
      historicalEventId: row.historicalEventId ?? NONE,
      communityEventId: row.communityEventId ?? NONE,
    }),
    onCreate: async (form) => {
      await createArticle(toPayload(form));
    },
    onUpdate: async (id, form) => {
      await updateArticle(id, toPayload(form));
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
    refresh: list.refresh,
  });

  const statusLabel = (status: string) => {
    const key = `articles.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const handlePublish = async (row: Article) => {
    try {
      await publishArticle(row.id);
      appToast.success("articles.publish_success");
      await list.refresh();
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
        status: "draft",
      });
      appToast.success("articles.unpublish_success");
      await list.refresh();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "articles.unpublish_failed"));
    }
  };

  const renderForm = (idPrefix: string) => (
    <>
      <FormField
        label={t("articles.fields.title")}
        htmlFor={`${idPrefix}-title`}
        error={crud.fieldErrors.title}
      >
        <Input
          id={`${idPrefix}-title`}
          aria-invalid={!!crud.fieldErrors.title}
          value={crud.form.title}
          onChange={(e) => crud.patchForm({ title: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("articles.fields.content")}
        htmlFor={`${idPrefix}-content`}
        error={crud.fieldErrors.content}
      >
        <Textarea
          id={`${idPrefix}-content`}
          rows={6}
          aria-invalid={!!crud.fieldErrors.content}
          value={crud.form.content}
          onChange={(e) => crud.patchForm({ content: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("articles.fields.historical_event")}
        htmlFor={`${idPrefix}-he`}
      >
        <Select
          value={crud.form.historicalEventId}
          onValueChange={(historicalEventId) =>
            crud.patchForm({ historicalEventId })
          }
        >
          <SelectTrigger id={`${idPrefix}-he`}>
            <SelectValue placeholder={t("articles.fields.none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("articles.fields.none")}</SelectItem>
            {historicalEvents.map((ev) => (
              <SelectItem key={ev.id} value={ev.id}>
                {ev.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("articles.fields.community_event")}
        htmlFor={`${idPrefix}-ce`}
      >
        <Select
          value={crud.form.communityEventId}
          onValueChange={(communityEventId) =>
            crud.patchForm({ communityEventId })
          }
        >
          <SelectTrigger id={`${idPrefix}-ce`}>
            <SelectValue placeholder={t("articles.fields.none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("articles.fields.none")}</SelectItem>
            {communityEvents.map((ev) => (
              <SelectItem key={ev.id} value={ev.id}>
                {ev.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
    </>
  );

  const columns = useMemo<ColumnDef<Article, unknown>[]>(
    () => [
      {
        accessorKey: "title",
        header: t("articles.fields.title"),
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.title}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.authorName}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: t("articles.fields.status"),
        cell: ({ row }) => (
          <Badge
            variant={row.original.status === "published" ? "default" : "secondary"}
          >
            {statusLabel(row.original.status)}
          </Badge>
        ),
      },
      adminActionsColumn<Article>({
        t,
        entityName: t("articles.entity_name"),
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
        moreActions: (row) =>
          row.status !== "published"
            ? [
                {
                  label: t("articles.actions.publish"),
                  onClick: () => void handlePublish(row),
                },
              ]
            : [
                {
                  label: t("articles.actions.unpublish"),
                  onClick: () => void handleUnpublish(row),
                },
              ],
      }),
    ],
    [t, crud.openEdit]
  );

  return (
    <AdminListPageShell
      title={t("articles.page_title")}
      description={t("articles.page_description")}
      onCreate={crud.openCreate}
      createLabel={t("articles.create_button")}
      searchPlaceholder={t("articles.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("articles.empty_title")}
      emptyDescription={t("articles.empty_description")}
      filterOptions={ARTICLE_STATUSES.map((s) => ({
        value: s,
        label: statusLabel(s),
      }))}
      loadingColumns={3}
    >
      <AdminCrudDialogs
        crud={crud}
        createTitle={t("articles.create_title")}
        editTitle={t("articles.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-article", edit: "edit-article" }}
        deleteDescription={(row) =>
          t("articles.delete_description", { name: row.title })
        }
        contentClassName="sm:max-w-lg"
      />
    </AdminListPageShell>
  );
}
