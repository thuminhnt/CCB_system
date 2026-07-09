import { useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Bookmark as BookmarkIcon,
  Calendar,
  Newspaper,
  ScrollText,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { useBookmarks, type Bookmark } from "@/shared/social/useBookmarks";
import { CardEmptyState } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import "@/features/user/saved/savedPage.css";

type SavedCategory = {
  type: string;
  labelKey: string;
  icon: LucideIcon;
};

const ALL_VALUE = "all";

const SAVED_CATEGORIES: SavedCategory[] = [
  { type: "veteran", labelKey: "user_sidebar.saved_categories.veteran", icon: Users },
  { type: "history", labelKey: "user_sidebar.saved_categories.history", icon: ScrollText },
  { type: "news", labelKey: "user_sidebar.saved_categories.news", icon: Newspaper },
  { type: "event", labelKey: "user_sidebar.saved_categories.event", icon: Calendar },
];

const CATEGORY_BY_TYPE = new Map(SAVED_CATEGORIES.map((c) => [c.type, c]));

type SavedDateGroup = {
  dateKey: string;
  label: string;
  items: Bookmark[];
};

function resolveActiveType(raw: string | null): string {
  if (raw && CATEGORY_BY_TYPE.has(raw)) return raw;
  return ALL_VALUE;
}

function bookmarkDateKey(iso: string): string {
  const date = new Date(iso);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function groupBookmarksByDate(items: Bookmark[], locale: string): SavedDateGroup[] {
  const sorted = [...items].sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  const map = new Map<string, Bookmark[]>();

  for (const item of sorted) {
    const key = bookmarkDateKey(item.savedAt);
    const bucket = map.get(key);
    if (bucket) bucket.push(item);
    else map.set(key, [item]);
  }

  return [...map.entries()].map(([dateKey, groupItems]) => ({
    dateKey,
    label: formatLocaleDate(groupItems[0].savedAt, locale),
    items: groupItems,
  }));
}

export function SavedBookmarksPage() {
  const { t, locale } = useI18n();
  const rootRef = useRef<HTMLDivElement>(null);
  const [searchParams] = useSearchParams();
  const { bookmarks, remove } = useBookmarks();

  const activeType = resolveActiveType(searchParams.get("type"));

  const visible = useMemo<Bookmark[]>(
    () =>
      activeType === ALL_VALUE
        ? bookmarks
        : bookmarks.filter((item) => item.type === activeType),
    [bookmarks, activeType]
  );

  const grouped = useMemo(
    () => groupBookmarksByDate(visible, locale),
    [visible, locale]
  );

  useReveal(rootRef, { duration: 0.7, stagger: 0.05 }, [activeType, visible.length]);

  const categoryLabel = (type: string) => {
    const category = CATEGORY_BY_TYPE.get(type);
    return category ? t(category.labelKey) : type;
  };

  return (
    <UserPortalPageShell
      rootRef={rootRef}
      className="uc-portal--saved"
      hideBand
      fullBleedBody
      title={t("saved_page.title")}
      description={t("saved_page.description")}
    >
      <div className="uc-saved-page">
      {visible.length === 0 ? (
        <div data-reveal>
          <CardEmptyState minHeightClass="min-h-52">
            <span className="uc-saved__empty-icon">
              <BookmarkIcon className="size-6" strokeWidth={1.6} />
            </span>
            <p className="uc-saved__empty-title">{t("saved_page.empty_title")}</p>
            <p>{t("saved_page.empty_description")}</p>
          </CardEmptyState>
        </div>
      ) : (
        <div className="uc-saved__groups" data-reveal>
          {grouped.map((group) => (
            <section key={group.dateKey} className="uc-saved__group">
              <div className="uc-saved__date-divider">
                <span>{group.label}</span>
              </div>
              <ul className="uc-saved__list">
                {group.items.map((item) => {
                  const category = CATEGORY_BY_TYPE.get(item.type);
                  const CategoryIcon = category?.icon ?? BookmarkIcon;
                  return (
                    <li key={`${item.type}-${item.id}`} className="uc-saved__item">
                      <Link to={item.path} className="uc-saved__link">
                        <span className="uc-saved__icon" aria-hidden>
                          <CategoryIcon className="size-4" strokeWidth={1.75} />
                        </span>
                        <span className="uc-saved__body">
                          <span className="uc-saved__title">{item.title}</span>
                          <span className="uc-saved__meta">
                            <span className="uc-saved__type">{categoryLabel(item.type)}</span>
                          </span>
                        </span>
                      </Link>
                      <button
                        type="button"
                        className="uc-saved__remove"
                        aria-label={t("user_sidebar.saved_remove")}
                        onClick={() => remove(item.type, item.id)}
                      >
                        <X className="size-4" strokeWidth={2} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
      </div>
    </UserPortalPageShell>
  );
}
