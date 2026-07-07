import { useState } from "react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { historicalEventStatusLabel } from "@/features/admin/historical-events/historicalEventsPage.utils";
import { AdminCardBulkCheckbox } from "@/features/admin/_shared/crud/AdminCardBulkCheckbox";
import { AdminCardCoverImage } from "@/features/admin/_shared/crud/AdminCardCoverImage";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";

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
  return item.yearEnd != null ? `${item.yearStart} – ${item.yearEnd}` : String(item.yearStart);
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
  const [showTechnical, setShowTechnical] = useState(false);
  const canSelect = selectedIds != null && onToggleRow != null;
  const isPublished = item.status === "published";
  const overview = item.overview?.trim() ?? "";
  const shouldShowOverview = overview.length > 0 && overview.length <= 180;

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-start gap-3">
        {canSelect ? (
          <AdminCardBulkCheckbox
            id={item.id}
            checked={selectedIds.has(item.id)}
            onToggle={onToggleRow}
            ariaLabel={bulkAriaLabel ?? t("admin.bulk.select_row")}
          />
        ) : null}
        <AdminCardCoverImage url={item.imageUrl} alt={item.title} />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base font-semibold leading-snug text-foreground">{item.title}</h3>
            <Badge variant={isPublished ? "default" : "secondary"} className="text-xs">
              {historicalEventStatusLabel(t, item.status)}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground/80">{t("historical_events.fields.years")}</span>
            {": "}
            {yearsLabel(item)}
          </p>
          {item.periodName ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {t("historical_events.fields.period")}
              </span>
              {": "}
              {item.periodName}
            </p>
          ) : null}
          {item.regionName ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {t("historical_events.fields.region")}
              </span>
              {": "}
              {item.regionName}
            </p>
          ) : null}
          {shouldShowOverview ? (
            <p className="text-sm text-muted-foreground">{overview}</p>
          ) : null}
        </div>
      </div>

      <div className="border-t pt-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs text-muted-foreground"
          onClick={() => setShowTechnical((value) => !value)}
        >
          {showTechnical ? t("common.hide_technical") : t("common.show_technical")}
        </Button>
        {showTechnical ? (
          <dl className="mt-1 space-y-1 rounded-lg bg-muted/40 p-3 text-xs">
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("historical_events.fields.slug")}
              </dt>
              <dd className="font-mono">{item.slug}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("historical_events.fields.tags")}
              </dt>
              <dd>{item.tags.length > 0 ? item.tags.join(", ") : "—"}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("historical_events.fields.view_count")}
              </dt>
              <dd>{item.viewCount}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("historical_events.fields.created_at")}
              </dt>
              <dd>{formatDate(item.createdAt)}</dd>
            </div>
          </dl>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 border-t pt-3">
        {isPublished ? (
          <Button type="button" size="sm" variant="outline" onClick={() => onUnpublish(item)}>
            {t("historical_events.actions.unpublish")}
          </Button>
        ) : (
          <Button type="button" size="sm" variant="outline" onClick={() => onPublish(item)}>
            {t("historical_events.actions.publish")}
          </Button>
        )}
        <Button type="button" size="sm" variant="outline" onClick={() => onFigures(item.id)}>
          {t("historical_events.actions.figures")}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => onEdit(item)}>
          {t("common.edit")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDelete(item)}
        >
          {t("common.delete")}
        </Button>
      </div>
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
    <ul className="grid gap-3">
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
