import { useState } from "react";
import type { CommunityAppeal } from "@/features/admin/community-appeals/communityAppeal.types";
import {
  communityAppealStatusLabel,
  communityAppealTypeLabel,
} from "@/features/admin/community-appeals/communityAppealsPage.utils";
import { AdminCardCoverImage } from "@/features/admin/_shared/crud/AdminCardCoverImage";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";

type CommunityAppealCardListProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  data: CommunityAppeal[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
  onEdit: (item: CommunityAppeal) => void;
  onDelete: (item: CommunityAppeal) => void;
  onPublish: (item: CommunityAppeal) => void;
  onUnpublish: (item: CommunityAppeal) => void;
};

function CommunityAppealCard({
  t,
  item,
  formatDate,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
}: {
  t: CommunityAppealCardListProps["t"];
  item: CommunityAppeal;
  formatDate: CommunityAppealCardListProps["formatDate"];
  onEdit: CommunityAppealCardListProps["onEdit"];
  onDelete: CommunityAppealCardListProps["onDelete"];
  onPublish: CommunityAppealCardListProps["onPublish"];
  onUnpublish: CommunityAppealCardListProps["onUnpublish"];
}) {
  const [showTechnical, setShowTechnical] = useState(false);
  const isPublished = item.status === "published";

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex gap-3">
        <AdminCardCoverImage url={item.imageUrl} alt={item.title} />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base font-semibold leading-snug text-foreground">
              {item.title}
            </h3>
            <Badge variant={isPublished ? "default" : "secondary"} className="text-xs">
              {communityAppealStatusLabel(t, item.status)}
            </Badge>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="outline" className="text-xs font-normal">
              {communityAppealTypeLabel(t, item.appealType)}
            </Badge>
          </div>
          {item.organizationName?.trim() ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {t("community_appeals.fields.organization_name")}
              </span>
              {": "}
              {item.organizationName}
            </p>
          ) : null}
          {isPublished && item.publishedAt ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {t("community_appeals.fields.published_at")}
              </span>
              {": "}
              {formatDate(item.publishedAt)}
            </p>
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
                {t("community_appeals.fields.view_count")}
              </dt>
              <dd>{item.viewCount}</dd>
            </div>
          </dl>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 border-t pt-3">
        {isPublished ? (
          <Button type="button" size="sm" variant="outline" onClick={() => onUnpublish(item)}>
            {t("community_appeals.actions.unpublish")}
          </Button>
        ) : (
          <Button type="button" size="sm" variant="outline" onClick={() => onPublish(item)}>
            {t("community_appeals.actions.publish")}
          </Button>
        )}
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

export function CommunityAppealCardList({
  t,
  data,
  emptyTitle,
  emptyDescription,
  formatDate,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
}: CommunityAppealCardListProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="grid gap-3">
      {data.map((item) => (
        <CommunityAppealCard
          key={item.id}
          t={t}
          item={item}
          formatDate={formatDate}
          onEdit={onEdit}
          onDelete={onDelete}
          onPublish={onPublish}
          onUnpublish={onUnpublish}
        />
      ))}
    </ul>
  );
}
