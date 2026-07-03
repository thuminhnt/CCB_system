import { useEffect, useState } from "react";
import type { Article } from "@/features/admin/articles/article.types";
import { publishArticle } from "@/features/admin/articles/articlesService";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Spinner } from "@/ui/spinner";

type ArticleScheduleDialogProps = {
  article: Article | null;
  onOpenChange: (open: boolean) => void;
  onScheduled: () => void | Promise<void>;
};

function toLocalInputValue(iso?: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function ArticleScheduleDialog({
  article,
  onOpenChange,
  onScheduled,
}: ArticleScheduleDialogProps) {
  const { t } = useI18n();
  const [publishAt, setPublishAt] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setPublishAt(toLocalInputValue(article?.publishedAt));
  }, [article]);

  const handleOpenChange = (open: boolean) => {
    if (!open) onOpenChange(false);
    else if (article) setPublishAt(toLocalInputValue(article.publishedAt));
  };

  const handleSubmit = async () => {
    if (!article || !publishAt) {
      appToast.error(t("articles.schedule.errors.datetime_required"));
      return;
    }

    const at = new Date(publishAt);
    if (Number.isNaN(at.getTime())) {
      appToast.error(t("articles.schedule.errors.datetime_invalid"));
      return;
    }

    setSaving(true);
    try {
      await publishArticle(article.id, at.toISOString());
      appToast.success(
        at.getTime() > Date.now()
          ? t("articles.schedule.success_scheduled")
          : t("articles.publish_success")
      );
      onOpenChange(false);
      await onScheduled();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "articles.publish_failed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={article != null} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("articles.schedule.title")}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="article-schedule-at">{t("articles.schedule.datetime")}</Label>
          <Input
            id="article-schedule-at"
            type="datetime-local"
            value={publishAt}
            onChange={(e) => setPublishAt(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">{t("articles.schedule.hint")}</p>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button type="button" disabled={saving} onClick={() => void handleSubmit()}>
            {saving ? <Spinner data-icon="inline-start" /> : null}
            {t("articles.schedule.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
