import { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Bookmark as BookmarkIcon,
  Calendar,
  ChevronDown,
  Newspaper,
  ScrollText,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useBookmarks } from "@/shared/social/useBookmarks";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";

type SavedBookmarksNavProps = {
  isCollapsed: boolean;
  onNavigate?: () => void;
  /** Mở rộng lại sidebar khi user bấm mục Đã lưu ở trạng thái thu gọn. */
  onExpandSidebar?: () => void;
};

type SavedCategory = {
  type: string;
  labelKey: string;
  icon: LucideIcon;
};

const SAVED_CATEGORIES: SavedCategory[] = [
  { type: "veteran", labelKey: "user_sidebar.saved_categories.veteran", icon: Users },
  { type: "history", labelKey: "user_sidebar.saved_categories.history", icon: ScrollText },
  { type: "news", labelKey: "user_sidebar.saved_categories.news", icon: Newspaper },
  { type: "event", labelKey: "user_sidebar.saved_categories.event", icon: Calendar },
];

export function SavedBookmarksNav({
  isCollapsed,
  onNavigate,
  onExpandSidebar,
}: SavedBookmarksNavProps) {
  const { t } = useI18n();
  const { bookmarks } = useBookmarks();
  const [open, setOpen] = useState(false);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of bookmarks) {
      map.set(item.type, (map.get(item.type) ?? 0) + 1);
    }
    return map;
  }, [bookmarks]);

  const categories = useMemo(
    () =>
      SAVED_CATEGORIES.map((category) => ({
        ...category,
        count: counts.get(category.type) ?? 0,
      })),
    [counts]
  );

  const total = bookmarks.length;
  const label = t("user_sidebar.saved");

  if (isCollapsed) {
    const trigger = (
      <button
        type="button"
        className="user-sidebar__nav-link user-sidebar__saved-trigger"
        onClick={() => {
          onExpandSidebar?.();
          setOpen(true);
        }}
      >
        <span className="user-sidebar__saved-icon-wrap">
          <BookmarkIcon
            className="user-sidebar__nav-icon size-4 shrink-0"
            strokeWidth={1.75}
          />
          {total > 0 ? <span className="user-sidebar__saved-dot" aria-hidden /> : null}
        </span>
      </button>
    );

    return (
      <Tooltip>
        <TooltipTrigger asChild>{trigger}</TooltipTrigger>
        <TooltipContent
          side="right"
          sideOffset={10}
          className="user-sidebar__tooltip !animate-none"
        >
          {total > 0 ? `${label} (${total})` : label}
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div className="user-sidebar__saved">
      <button
        type="button"
        className={cn("user-sidebar__nav-link user-sidebar__saved-trigger", open && "is-open")}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <BookmarkIcon
          className="user-sidebar__nav-icon size-4 shrink-0"
          strokeWidth={1.75}
        />
        <span className="user-sidebar__nav-label">{label}</span>
        {total > 0 ? <span className="user-sidebar__saved-count">{total}</span> : null}
        <ChevronDown
          className={cn("user-sidebar__saved-chevron size-4 shrink-0", open && "is-open")}
          strokeWidth={2}
        />
      </button>

      {open ? (
        <div className="user-sidebar__saved-panel">
          {categories.map((category) => {
            const CategoryIcon = category.icon;
            return (
              <NavLink
                key={category.type}
                to={`/saved?type=${category.type}`}
                className="user-sidebar__saved-group-trigger"
                onClick={onNavigate}
              >
                <CategoryIcon className="size-3.5 shrink-0" strokeWidth={1.75} />
                <span className="user-sidebar__saved-group-label">
                  {t(category.labelKey)}
                </span>
                {category.count > 0 ? (
                  <span className="user-sidebar__saved-count">{category.count}</span>
                ) : null}
              </NavLink>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
