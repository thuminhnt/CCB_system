import { useMemo, useRef, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { UploadIcon, LinkIcon } from "lucide-react";
import {
  AdminListPageShell,
  DeleteConfirmDialog,
  adminActionsColumn,
} from "@/features/admin/_shared/crud";
import { adminEntityLabel } from "@/features/admin/_shared/adminEntityLabel";
import { MEDIA_ENTITY_FILTER_VALUES } from "@/features/admin/_shared/adminEntityTypes";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { useMediaList } from "@/features/admin/media/useMediaList";
import {
  deleteMediaFile,
  uploadMediaFile,
} from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import { useI18n } from "@/i18n/I18nProvider";
import { appToast } from "@/lib/appToast";
import { formatApiError } from "@/lib/apiError";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { formatFileSize } from "@/lib/formatFileSize";
import { LinkExternalMediaDialog } from "@/features/admin/media/LinkExternalMediaDialog";

export function MediaPage() {
  const { t, locale } = useI18n();
  const list = useMediaList();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaFile | null>(null);
  const [deleting, setDeleting] = useState(false);

  const entityLabel = (entityType: string | null) =>
    adminEntityLabel(t, entityType, {
      unassignedLabel: t("entity_types.unassigned"),
    });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      await uploadMediaFile(file);
      appToast.success(t("media_library.upload_success"));
      await list.refresh();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "media_library.upload_failed"));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMediaFile(deleteTarget.id);
      appToast.success(t("media_library.delete_success"));
      setDeleteTarget(null);
      await list.refresh();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "media_library.delete_failed"));
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (iso: string) => formatLocaleDateTime(iso, locale);

  const columns = useMemo<ColumnDef<MediaFile, unknown>[]>(
    () => [
      {
        id: "preview",
        header: t("media_library.fields.preview"),
        cell: ({ row }) => {
          const url = resolveMediaUrl(row.original.fileUrl);
          if (row.original.fileType === "image" && url) {
            return (
              <img
                src={url}
                alt=""
                className="size-10 rounded object-cover"
              />
            );
          }
          return (
            <Badge variant="outline" className="uppercase">
              {row.original.fileType}
            </Badge>
          );
        },
      },
      {
        accessorKey: "originalName",
        header: t("media_library.fields.name"),
        cell: ({ row }) => {
          const url = resolveMediaUrl(row.original.fileUrl);
          return url ? (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="text-primary underline-offset-4 hover:underline"
            >
              {row.original.originalName}
            </a>
          ) : (
            row.original.originalName
          );
        },
      },
      {
        accessorKey: "fileType",
        header: t("media_library.fields.type"),
      },
      {
        accessorKey: "fileSize",
        header: t("media_library.fields.size"),
        cell: ({ row }) => formatFileSize(row.original.fileSize, locale, t),
      },
      {
        accessorKey: "entityType",
        header: t("media_library.fields.entity"),
        cell: ({ row }) => entityLabel(row.original.entityType),
      },
      {
        accessorKey: "entityId",
        header: t("media_library.fields.entity_id"),
        cell: ({ row }) => (
          <span className="font-mono text-xs">
            {row.original.entityId ?? t("common.empty_dash")}
          </span>
        ),
      },
      {
        accessorKey: "uploaderName",
        header: t("media_library.fields.uploader"),
      },
      {
        accessorKey: "createdAt",
        header: t("media_library.fields.created_at"),
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      adminActionsColumn<MediaFile>({
        t,
        entityName: t("media_library.entity_name"),
        onDelete: setDeleteTarget,
      }),
    ],
    [t, locale, formatDate, entityLabel]
  );

  const uploadToolbar = (
    <div className="flex flex-wrap items-center gap-2">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept="image/*,video/*,.pdf"
        onChange={(e) => void handleUpload(e)}
      />
      <Button
        size="sm"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
      >
        {uploading ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <UploadIcon data-icon="inline-start" />
        )}
        {t("media_library.upload_button")}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => setLinkDialogOpen(true)}
        disabled={uploading}
      >
        <LinkIcon data-icon="inline-start" />
        {t("media_library.link_button")}
      </Button>
    </div>
  );

  return (
    <>
      <AdminListPageShell
        title={t("media_library.page_title")}
        description={t("media_library.page_description")}
        searchPlaceholder={t("media_library.search_placeholder")}
        list={list}
        columns={columns}
        emptyTitle={t("media_library.empty_title")}
        emptyDescription={t("media_library.empty_description")}
        filterOptions={[
          ...MEDIA_ENTITY_FILTER_VALUES.map((value) => ({
            value,
            label: entityLabel(value),
          })),
          { value: "unassigned", label: t("entity_types.unassigned") },
        ]}
        statusFilterLabel={t("media_library.filter_entity")}
        toolbarExtra={uploadToolbar}
        loadingColumns={7}
      />

      <DeleteConfirmDialog
        open={deleteTarget != null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        description={
          deleteTarget
            ? t("media_library.delete_description", {
                name: deleteTarget.originalName,
              })
            : undefined
        }
        onConfirm={() => void handleDelete()}
        isDeleting={deleting}
      />

      <LinkExternalMediaDialog
        open={linkDialogOpen}
        onOpenChange={setLinkDialogOpen}
        onSuccess={list.refresh}
      />
    </>
  );
}
