import { Bookmark as BookmarkIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { useBookmarks } from "@/shared/social/useBookmarks";
import { appToast } from "@/lib/appToast";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/I18nProvider";

type BookmarkButtonProps = {
  type: string;
  id: string;
  title: string;
  path: string;
  /** Metadata phụ dùng để lọc trong trang "Đã lưu". */
  meta?: Record<string, string>;
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm" | "lg" | "icon" | "icon-sm";
  className?: string;
};

export function BookmarkButton({
  type,
  id,
  title,
  path,
  meta,
  variant = "outline",
  size = "sm",
  className,
}: BookmarkButtonProps) {
  const { t } = useI18n();
  const { isBookmarked, toggle } = useBookmarks();
  const saved = isBookmarked(type, id);

  const handleToggle = () => {
    const added = toggle({ type, id, title, path, ...(meta ? { meta } : {}) });
    appToast.success(
      added ? t("common.bookmark_added") : t("common.bookmark_removed")
    );
  };

  return (
    <Button
      type="button"
      variant={saved ? "secondary" : variant}
      size={size}
      className={className}
      aria-pressed={saved}
      onClick={handleToggle}
    >
      <BookmarkIcon
        data-icon="inline-start"
        className={cn("size-4", saved && "fill-current")}
      />
      {saved ? t("common.bookmark_saved") : t("common.bookmark")}
    </Button>
  );
}
