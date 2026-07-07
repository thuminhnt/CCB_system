import type { CommunityPost } from "@/features/public/news/communityPost.types";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { Button } from "@/ui/button";

type ModerationCardListProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  data: CommunityPost[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
  onDelete: (item: CommunityPost) => void;
};

function preview(text: string, maxLength = 220) {
  const value = text.trim();
  return value.length <= maxLength ? value : `${value.slice(0, maxLength)}…`;
}

export function ModerationCardList({
  t,
  data,
  emptyTitle,
  emptyDescription,
  formatDate,
  onDelete,
}: ModerationCardListProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="grid gap-3">
      {data.map((item) => (
        <li key={item.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-base font-semibold text-foreground">{item.authorName}</p>
              <p className="text-xs text-muted-foreground">{formatDate(item.createdAt)}</p>
            </div>
            <p className="line-clamp-3 text-sm text-muted-foreground">{preview(item.content)}</p>
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {t("moderation.fields.likes")}
              </span>
              {": "}
              {item.likeCount}
              {" · "}
              <span className="font-medium text-foreground/80">
                {t("moderation.fields.comments")}
              </span>
              {": "}
              {item.commentCount}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 border-t pt-3">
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
      ))}
    </ul>
  );
}
