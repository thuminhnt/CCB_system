import { ExternalLinkIcon, FileTextIcon, FilmIcon, LinkIcon, Trash2Icon } from "lucide-react";
import { adminEntityLabel } from "@/features/admin/_shared/adminEntityLabel";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import type { MediaFile } from "@/shared/media/media.types";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { formatFileSize } from "@/lib/formatFileSize";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { cn } from "@/lib/utils";

type MediaCardGridProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  locale: string;
  data: MediaFile[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
  onDelete: (file: MediaFile) => void;
  onAssign?: (file: MediaFile) => void;
  /** Hiện nút gắn nổi bật ở chân card (luồng file chưa gán). */
  emphasizeAssign?: boolean;
};

function fileTypeLabel(
  t: MediaCardGridProps["t"],
  fileType: string
): string {
  const key = `media_library.file_types.${fileType}`;
  const label = t(key);
  return label === key ? fileType : label;
}

function MediaPreview({ file }: { file: MediaFile }) {
  const url = resolveMediaUrl(file.fileUrl);

  if (file.fileType === "image" && url) {
    return (
      <img
        src={url}
        alt={file.originalName}
        loading="lazy"
        className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
    );
  }

  if (file.fileType === "video") {
    return (
      <div className="flex size-full flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">
        <FilmIcon className="size-10" strokeWidth={1.25} />
      </div>
    );
  }

  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">
      <FileTextIcon className="size-10" strokeWidth={1.25} />
    </div>
  );
}

export function MediaCardGrid({
  t,
  locale,
  data,
  emptyTitle,
  emptyDescription,
  formatDate,
  onDelete,
  onAssign,
  emphasizeAssign = false,
}: MediaCardGridProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {data.map((file) => {
        const url = resolveMediaUrl(file.fileUrl);
        const entityLabel = adminEntityLabel(t, file.entityType, {
          unassignedLabel: t("entity_types.unassigned"),
        });
        const sizeLabel =
          file.fileSize > 0 ? formatFileSize(file.fileSize, locale, t) : null;

        return (
          <li
            key={file.id}
            className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="relative aspect-[4/3] overflow-hidden border-b bg-muted/40">
              <MediaPreview file={file} />
              {url ? (
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute inset-0 z-[1]"
                  aria-label={t("media_library.card.open_file", { name: file.originalName })}
                />
              ) : null}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="absolute right-2 top-2 z-[2] flex gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                {url ? (
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="secondary"
                    className="pointer-events-auto size-8 bg-background/90 shadow-sm"
                    asChild
                  >
                    <a href={url} target="_blank" rel="noreferrer" aria-label={t("common.view")}>
                      <ExternalLinkIcon />
                    </a>
                  </Button>
                ) : null}
                <Button
                  type="button"
                  size="icon-sm"
                  variant="secondary"
                  className="pointer-events-auto size-8 bg-background/90 text-destructive shadow-sm hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => onDelete(file)}
                  aria-label={t("common.delete")}
                >
                  <Trash2Icon />
                </Button>
                {onAssign ? (
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="secondary"
                    className="pointer-events-auto size-8 bg-background/90 shadow-sm"
                    onClick={() => onAssign(file)}
                    aria-label={t("media_library.assignment.open")}
                  >
                    <LinkIcon />
                  </Button>
                ) : null}
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-2 p-3">
              <p className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
                {file.originalName}
              </p>

              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary" className="text-[0.6875rem] font-medium">
                  {fileTypeLabel(t, file.fileType)}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[0.6875rem] font-medium",
                    !file.entityType && "border-dashed text-muted-foreground"
                  )}
                >
                  {entityLabel}
                </Badge>
              </div>

              <div className="mt-auto space-y-2">
                <div className="space-y-0.5 text-xs text-muted-foreground">
                  <p>
                    {sizeLabel ? `${sizeLabel} · ` : ""}
                    {t("media_library.card.uploaded_by", { name: file.uploaderName })}
                  </p>
                  <p>
                    {t("media_library.card.uploaded_at", {
                      date: formatDate(file.createdAt),
                    })}
                  </p>
                </div>
                {emphasizeAssign && onAssign ? (
                  <Button
                    type="button"
                    size="sm"
                    className="w-full"
                    onClick={() => onAssign(file)}
                  >
                    <LinkIcon data-icon="inline-start" />
                    {t("media_library.assignment.open")}
                  </Button>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
