import { useCallback, useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { AdminListPageShell } from "@/features/admin/_shared/crud";
import { adminActionsColumn } from "@/features/admin/_shared/crud/adminActionsColumn";
import { DeleteConfirmDialog } from "@/features/admin/_shared/crud/DeleteConfirmDialog";
import type { CommunityPost } from "@/features/public/news/communityPost.types";
import {
  deleteCommunityPost,
  fetchCommunityPosts,
} from "@/features/public/news/communityPostsService";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import type { AdminListQuery } from "@/features/admin/_shared/crud/useAdminList";
import type { PaginatedResult } from "@/features/admin/_shared/crud";

function truncate(text: string, max = 120) {
  const trimmed = text.trim();
  return trimmed.length <= max ? trimmed : `${trimmed.slice(0, max)}…`;
}

export function CommunityModerationPage() {
  const { t, locale } = useI18n();
  const [query, setQuery] = useState<AdminListQuery>({
    search: "",
    page: 1,
    pageSize: 20,
    statusFilter: "all",
    roleFilter: "all",
  });
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PaginatedResult<CommunityPost>>({
    data: [],
    total: 0,
    page: 1,
    pageSize: 20,
    totalPages: 0,
  });
  const [deleteTarget, setDeleteTarget] = useState<CommunityPost | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchCommunityPosts({
        page: query.page,
        pageSize: query.pageSize,
      });
      const filtered = query.search.trim()
        ? result.data.filter((post) => {
            const q = query.search.toLowerCase();
            return (
              post.content.toLowerCase().includes(q) ||
              post.authorName.toLowerCase().includes(q)
            );
          })
        : result.data;

      setData({
        data: filtered,
        total: query.search.trim() ? filtered.length : result.total,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: Math.ceil(
          (query.search.trim() ? filtered.length : result.total) / result.pageSize
        ),
      });
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "moderation.load_failed"));
      setData({
        data: [],
        total: 0,
        page: query.page,
        pageSize: query.pageSize,
        totalPages: 0,
      });
    } finally {
      setLoading(false);
    }
  }, [query.page, query.pageSize, query.search, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const list = {
    query,
    data,
    loading,
    setSearch: (search: string) => setQuery((q) => ({ ...q, search, page: 1 })),
    setPage: (page: number) => setQuery((q) => ({ ...q, page })),
    setPageSize: (pageSize: number) => setQuery((q) => ({ ...q, pageSize, page: 1 })),
    setStatusFilter: (statusFilter: string) =>
      setQuery((q) => ({ ...q, statusFilter, page: 1 })),
    refresh: load,
  };

  const formatDate = (iso: string) => formatLocaleDateTime(iso, locale);

  const columns = useMemo<ColumnDef<CommunityPost, unknown>[]>(
    () => [
      {
        accessorKey: "authorName",
        header: t("moderation.fields.author"),
      },
      {
        accessorKey: "content",
        header: t("moderation.fields.content"),
        cell: ({ row }) => (
          <span className="line-clamp-2 max-w-xl text-sm">
            {truncate(row.original.content)}
          </span>
        ),
      },
      {
        accessorKey: "likeCount",
        header: t("moderation.fields.likes"),
      },
      {
        accessorKey: "commentCount",
        header: t("moderation.fields.comments"),
      },
      {
        accessorKey: "createdAt",
        header: t("moderation.fields.created_at"),
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      adminActionsColumn<CommunityPost>({
        t,
        entityName: t("moderation.entity_name"),
        onDelete: setDeleteTarget,
      }),
    ],
    [t, locale]
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCommunityPost(deleteTarget.id);
      appToast.success(t("moderation.delete_success"));
      setDeleteTarget(null);
      await load();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "moderation.delete_failed"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <AdminListPageShell
        title={t("moderation.page_title")}
        description={t("moderation.page_description")}
        searchPlaceholder={t("moderation.search_placeholder")}
        list={list}
        columns={columns}
        emptyTitle={t("moderation.empty_title")}
        emptyDescription={t("moderation.empty_description")}
        loadingColumns={5}
      />

      <DeleteConfirmDialog
        open={deleteTarget != null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={t("moderation.delete_title")}
        description={
          deleteTarget
            ? t("moderation.delete_description", {
                author: deleteTarget.authorName,
              })
            : ""
        }
        onConfirm={() => void handleDelete()}
        isDeleting={deleting}
      />
    </>
  );
}
