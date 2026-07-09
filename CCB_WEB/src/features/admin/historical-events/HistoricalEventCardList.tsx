import {
  CalendarIcon,
  EyeIcon,
  LayersIcon,
  MapPinIcon,
  PencilIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { historicalEventStatusLabel } from "@/features/admin/historical-events/historicalEventsPage.utils";
import { AdminCardBulkCheckbox } from "@/features/admin/_shared/crud/AdminCardBulkCheckbox";
import { AdminCardCoverImage } from "@/features/admin/_shared/crud/AdminCardCoverImage";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";

type HistoricalEventCardListProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  data: HistoricalEvent[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
  onEdit: (item: HistoricalEvent) => void;
  onDelete: (item: HistoricalEvent) => void;
  onPublish: (item: HistoricalEvent) => void;
  onUnpublish: (item: HistoricalEvent) => void;
  onFigures: (eventId: string) => void;
  selectedIds?: Set<string>;
  onToggleRow?: (id: string) => void;
  bulkAriaLabel?: string;
};

function yearsLabel(item: HistoricalEvent) {
  return item.yearEnd != null && item.yearEnd !== item.yearStart
    ? `${item.yearStart} – ${item.yearEnd}`
    : String(item.yearStart);
}

function MetaItem({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof CalendarIcon;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
      title={label}
    >
      <Icon className="size-3 shrink-0" strokeWidth={1.75} />
      {children}
    </span>
  );
}

function HistoricalEventCard({
  t,
  item,
  formatDate,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
  onFigures,
  selectedIds,
  onToggleRow,
  bulkAriaLabel,
}: {
  t: HistoricalEventCardListProps["t"];
  item: HistoricalEvent;
  formatDate: HistoricalEventCardListProps["formatDate"];
  onEdit: HistoricalEventCardListProps["onEdit"];
  onDelete: HistoricalEventCardListProps["onDelete"];
  onPublish: HistoricalEventCardListProps["onPublish"];
  onUnpublish: HistoricalEventCardListProps["onUnpublish"];
  onFigures: HistoricalEventCardListProps["onFigures"];
  selectedIds?: Set<string>;
  onToggleRow?: (id: string) => void;
  bulkAriaLabel?: string;
}) {
  const canSelect = selectedIds != null && onToggleRow != null;
  const isPublished = item.status === "published";
  const overview = item.overview?.trim() ?? "";

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        {canSelect ? (
          <AdminCardBulkCheckbox
            id={item.id}
            checked={selectedIds.has(item.id)}
            onToggle={onToggleRow}
            ariaLabel={bulkAriaLabel ?? t("admin.bulk.select_row")}
          />
        ) : null}
        <AdminCardCoverImage
          url={item.imageUrl}
          alt={item.title}
          className="size-20 rounded-lg border object-cover"
        />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base leading-snug font-semibold text-foreground">
              {item.title}
            </h3>
            <Badge variant={isPublished ? "default" : "secondary"} className="shrink-0 text-xs">
              {historicalEventStatusLabel(t, item.status)}
            </Badge>
          </div>
          <p className="truncate font-mono text-[0.6875rem] text-muted-foreground/70">
            /history/{item.slug}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <MetaItem icon={CalendarIcon} label={t("historical_events.fields.years")}>
              {yearsLabel(item)}
            </MetaItem>
            {item.periodName ? (
              <MetaItem icon={LayersIcon} label={t("historical_events.fields.period")}>
                {item.periodName}
              </MetaItem>
            ) : null}
            {item.regionName ? (
              <MetaItem icon={MapPinIcon} label={t("historical_events.fields.region")}>
                {item.regionName}
              </MetaItem>
            ) : null}
            <MetaItem icon={EyeIcon} label={t("historical_events.fields.view_count")}>
              {item.viewCount}
            </MetaItem>
          </div>
        </div>
      </div>

      {overview.length > 0 ? (
        <p className="line-clamp-2 text-sm text-muted-foreground">{overview}</p>
      ) : null}

      {item.tags.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-[0.6875rem]">
              {tag}
            </Badge>
          ))}
        </div>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-3">
        {isPublished ? (
          <Button type="button" size="sm" variant="outline" onClick={() => onUnpublish(item)}>
            {t("historical_events.actions.unpublish")}
          </Button>
        ) : (
          <Button type="button" size="sm" onClick={() => onPublish(item)}>
            {t("historical_events.actions.publish")}
          </Button>
        )}
        <Button type="button" size="sm" variant="outline" onClick={() => onFigures(item.id)}>
          <UsersIcon data-icon="inline-start" />
          {t("historical_events.actions.figures")}
        </Button>
        <span className="ml-auto inline-flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t("common.edit")}
                onClick={() => onEdit(item)}
              >
                <PencilIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t("common.edit")}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                aria-label={t("common.delete")}
                onClick={() => onDelete(item)}
              >
                <Trash2Icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t("common.delete")}</TooltipContent>
          </Tooltip>
        </span>
      </div>

      <p className="text-[0.6875rem] text-muted-foreground/60">
        {t("historical_events.fields.created_at")}: {formatDate(item.createdAt)}
      </p>
    </li>
  );
}

export function HistoricalEventCardList({
  t,
  data,
  emptyTitle,
  emptyDescription,
  formatDate,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
  onFigures,
  selectedIds,
  onToggleRow,
  bulkAriaLabel,
}: HistoricalEventCardListProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="grid gap-3 xl:grid-cols-2">
      {data.map((item) => (
        <HistoricalEventCard
          key={item.id}
          t={t}
          item={item}
          formatDate={formatDate}
          onEdit={onEdit}
          onDelete={onDelete}
          onPublish={onPublish}
          onUnpublish={onUnpublish}
          onFigures={onFigures}
          selectedIds={selectedIds}
          onToggleRow={onToggleRow}
          bulkAriaLabel={bulkAriaLabel}
        />
      ))}
    </ul>
  );
}
