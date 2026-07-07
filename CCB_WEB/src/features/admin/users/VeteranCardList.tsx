import { useState } from "react";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { AdminCardCoverImage } from "@/features/admin/_shared/crud/AdminCardCoverImage";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";

type VeteranCardListProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  data: Veteran[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
  onProfile: (item: Veteran) => void;
  onServiceHistory: (item: Veteran) => void;
};

function veteranStatusLabel(t: VeteranCardListProps["t"], status: string) {
  const key = `veterans.status.${status}`;
  const label = t(key);
  return label === key ? status : label;
}

function VeteranCard({
  t,
  item,
  formatDate,
  onProfile,
  onServiceHistory,
}: {
  t: VeteranCardListProps["t"];
  item: Veteran;
  formatDate: VeteranCardListProps["formatDate"];
  onProfile: VeteranCardListProps["onProfile"];
  onServiceHistory: VeteranCardListProps["onServiceHistory"];
}) {
  const [showTechnical, setShowTechnical] = useState(false);

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex gap-3">
        <AdminCardCoverImage
          url={item.avatarUrl}
          alt={item.fullName}
          className="size-16 rounded-full"
        />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base font-semibold leading-snug text-foreground">
              {item.fullName}
            </h3>
            <Badge variant="secondary" className="text-xs">
              {veteranStatusLabel(t, item.status)}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground/80">{t("veterans.fields.hometown")}</span>
            {": "}
            {item.hometown ?? "—"}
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
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("veterans.fields.birth_year")}
              </dt>
              <dd>{item.birthYear ?? "—"}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("veterans.fields.death_year")}
              </dt>
              <dd>{item.deathYear ?? "—"}</dd>
            </div>
            <div className="space-y-1">
              <dt className="font-medium text-muted-foreground">
                {t("veterans.fields.achievements")}
              </dt>
              <dd className="text-muted-foreground">{item.achievements ?? "—"}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("veterans.fields.created_at")}
              </dt>
              <dd>{formatDate(item.createdAt)}</dd>
            </div>
          </dl>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 border-t pt-3">
        <Button type="button" size="sm" variant="outline" onClick={() => onProfile(item)}>
          {t("users.actions.edit_veteran_profile")}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => onServiceHistory(item)}>
          {t("veterans.actions.service_history")}
        </Button>
      </div>
    </li>
  );
}

export function VeteranCardList({
  t,
  data,
  emptyTitle,
  emptyDescription,
  formatDate,
  onProfile,
  onServiceHistory,
}: VeteranCardListProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="grid gap-3">
      {data.map((item) => (
        <VeteranCard
          key={item.id}
          t={t}
          item={item}
          formatDate={formatDate}
          onProfile={onProfile}
          onServiceHistory={onServiceHistory}
        />
      ))}
    </ul>
  );
}
