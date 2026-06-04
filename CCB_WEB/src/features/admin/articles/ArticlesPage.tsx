import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminListPageShell,
  CreateEditDialog,
  DeleteConfirmDialog,
  FormField,
  TableRowActions,
} from "@/features/admin/_shared/crud";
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
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { patchFieldErrors } from "@/lib/crudForm";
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

type FieldErrors = Partial<Record<keyof ArticleForm, string>>;

const emptyForm: ArticleForm = {
  title: "",
  content: "",
  historicalEventId: NONE,
  communityEventId: NONE,
};

export function ArticlesPage() {
  const { t } = useI18n();
  const list = useArticlesList();

  const [historicalEvents, setHistoricalEvents] = useState<HistoricalEvent[]>([]);
  const [communityEvents, setCommunityEvents] = useState<CommunityEvent[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ArticleForm>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetchHistoricalEvents({ page: 1, pageSize: 200 }),
      fetchCommunityEvents({ page: 1, pageSize: 200 }),
    ])
      .then(([he, ce]) => {
        setHistoricalEvents(he.data);
        setCommunityEvents(ce.data);
      })
      .catch(() => {
        setHistoricalEvents([]);
        setCommunityEvents([]);
      });
  }, []);

  const statusLabel = (status: string) => {
    const key = `articles.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const patchForm = (patch: Partial<ArticleForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setFieldErrors((errs) => patchFieldErrors(errs, patch));
  };

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!form.title.trim()) errs.title = t("validation.title_required");
    if (!form.content.trim()) errs.content = t("validation.content_required");
    return errs;
  };

  const toPayload = () => ({
    title: form.title.trim(),
    content: form.content.trim() || null,
    historicalEventId:
      form.historicalEventId === NONE ? null : form.historicalEventId,
    communityEventId:
      form.communityEventId === NONE ? null : form.communityEventId,
  });

  const openCreate = () => {
    setForm(emptyForm);
    setFieldErrors({});
    setCreateOpen(true);
  };

  const openEdit = (row: Article) => {
    setEditingId(row.id);
    setForm({
      title: row.title,
      content: row.content ?? "",
      historicalEventId: row.historicalEventId ?? NONE,
      communityEventId: row.communityEventId ?? NONE,
    });
    setFieldErrors({});
    setEditOpen(true);
  };

  const submitCreate = async () => {
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    try {
      await createArticle(toPayload());
      setCreateOpen(false);
      appToast.success("articles.create_success");
      await list.refresh();
    } catch (e) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) setFieldErrors(fields);
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(formatApiError(e, t, "articles.create_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const submitEdit = async () => {
    if (!editingId) return;
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    try {
      await updateArticle(editingId, toPayload());
      setEditOpen(false);
      appToast.success("articles.save_success");
      await list.refresh();
    } catch (e) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) setFieldErrors(fields);
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(formatApiError(e, t, "articles.save_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (row: Article) => {
    try {
      await publishArticle(row.id);
      appToast.success("articles.publish_success");
      await list.refresh();
    } catch (e) {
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
    } catch (e) {
      appToast.error(formatApiError(e, t, "articles.unpublish_failed"));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteArticle(deleteTarget.id);
      setDeleteTarget(null);
      appToast.success("articles.delete_success");
      await list.refresh();
    } catch (e) {
      appToast.error(formatApiError(e, t, "articles.delete_failed"));
    } finally {
      setDeleting(false);
    }
  };

  const linkSelects = (idPrefix: string) => (
    <>
      <FormField
        label={t("articles.fields.historical_event")}
        htmlFor={`${idPrefix}-he`}
      >
        <Select
          value={form.historicalEventId}
          onValueChange={(historicalEventId) => patchForm({ historicalEventId })}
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
          value={form.communityEventId}
          onValueChange={(communityEventId) => patchForm({ communityEventId })}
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
      {
        id: "actions",
        header: () => <span className="sr-only">{t("common.more_actions")}</span>,
        cell: ({ row }) => (
          <TableRowActions
            entityName={t("articles.entity_name")}
            onEdit={() => openEdit(row.original)}
            onDelete={() => setDeleteTarget(row.original)}
            moreActions={[
              ...(row.original.status !== "published"
                ? [
                    {
                      label: t("articles.actions.publish"),
                      onClick: () => void handlePublish(row.original),
                    },
                  ]
                : [
                    {
                      label: t("articles.actions.unpublish"),
                      onClick: () => void handleUnpublish(row.original),
                    },
                  ]),
            ]}
          />
        ),
      },
    ],
    [t]
  );

  return (
    <AdminListPageShell
      title={t("articles.page_title")}
      description={t("articles.page_description")}
      onCreate={openCreate}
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
      <CreateEditDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        title={t("articles.create_title")}
        onSubmit={() => void submitCreate()}
        isSubmitting={submitting}
      >
        <FormField
          label={t("articles.fields.title")}
          htmlFor="create-article-title"
          error={fieldErrors.title}
        >
          <Input
            id="create-article-title"
            value={form.title}
            onChange={(e) => patchForm({ title: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("articles.fields.content")}
          htmlFor="create-article-content"
          error={fieldErrors.content}
        >
          <Textarea
            id="create-article-content"
            rows={6}
            value={form.content}
            onChange={(e) => patchForm({ content: e.target.value })}
          />
        </FormField>
        {linkSelects("create-article")}
      </CreateEditDialog>

      <CreateEditDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        title={t("articles.edit_title")}
        onSubmit={() => void submitEdit()}
        isSubmitting={submitting}
      >
        <FormField
          label={t("articles.fields.title")}
          htmlFor="edit-article-title"
          error={fieldErrors.title}
        >
          <Input
            id="edit-article-title"
            value={form.title}
            onChange={(e) => patchForm({ title: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("articles.fields.content")}
          htmlFor="edit-article-content"
          error={fieldErrors.content}
        >
          <Textarea
            id="edit-article-content"
            rows={6}
            value={form.content}
            onChange={(e) => patchForm({ content: e.target.value })}
          />
        </FormField>
        {linkSelects("edit-article")}
      </CreateEditDialog>

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        description={
          deleteTarget
            ? t("articles.delete_description", { name: deleteTarget.title })
            : undefined
        }
        onConfirm={() => void confirmDelete()}
        isDeleting={deleting}
      />
    </AdminListPageShell>
  );
}
