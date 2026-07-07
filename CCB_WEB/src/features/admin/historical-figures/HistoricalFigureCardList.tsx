import { useState } from "react";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import { AdminCardCoverImage } from "@/features/admin/_shared/crud/AdminCardCoverImage";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { Button } from "@/ui/button";

type HistoricalFigureCardListProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  data: HistoricalFigure[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
  showEvent: boolean;
  onEdit: (item: HistoricalFigure) => void;
  onDelete: (item: HistoricalFigure) => void;
};

function excerpt(text?: string | null, maxLength = 160) {
  const value = text?.trim() ?? "";
  if (!value) return "—";
  return value.length <= maxLength ? value : `${value.slice(0, maxLength)}…`;
}

function HistoricalFigureCard({
  t,
  item,
  formatDate,
  showEvent,
  onEdit,
  onDelete,
}: {
  t: HistoricalFigureCardListProps["t"];
  item: HistoricalFigure;
  formatDate: HistoricalFigureCardListProps["formatDate"];
  showEvent: boolean;
  onEdit: HistoricalFigureCardListProps["onEdit"];
  onDelete: HistoricalFigureCardListProps["onDelete"];
}) {
  const [showTechnical, setShowTechnical] = useState(false);

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex gap-3">
        <AdminCardCoverImage url={item.imageUrl} alt={item.name} />
        <div className="min-w-0 flex-1 space-y-2">
          <h3 className="text-base font-semibold leading-snug text-foreground">{item.name}</h3>
          {item.roleInEvent ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {t("historical_figures.fields.role")}
              </span>
              {": "}
              {item.roleInEvent}
            </p>
          ) : null}
          {showEvent ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {t("historical_figures.fields.event")}
              </span>
              {": "}
              {item.eventTitle ?? "—"}
            </p>
          ) : null}
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground/80">
              {t("historical_figures.fields.veteran")}
            </span>
            {": "}
            {item.veteranName ?? "—"}
          </p>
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
            <div className="space-y-1">
              <dt className="font-medium text-muted-foreground">
                {t("historical_figures.fields.biography")}
              </dt>
              <dd className="text-muted-foreground">{excerpt(item.biography)}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("historical_figures.fields.created_at")}
              </dt>
              <dd>{formatDate(item.createdAt)}</dd>
            </div>
          </dl>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 border-t pt-3">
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

export function HistoricalFigureCardList({
  t,
  data,
  emptyTitle,
  emptyDescription,
  formatDate,
  showEvent,
  onEdit,
  onDelete,
}: HistoricalFigureCardListProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="grid gap-3">
      {data.map((item) => (
        <HistoricalFigureCard
          key={item.id}
          t={t}
          item={item}
          formatDate={formatDate}
          showEvent={showEvent}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
