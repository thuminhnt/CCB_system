import { useMemo, useState, type ReactNode } from "react";
import {
  BookOpen,
  Calendar,
  ChevronDown,
  FileText,
  Filter,
  Image,
  Search,
  Video,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import { useUserSidebarData } from "@/features/user/_shared/shell/useUserSidebarData";
import type {
  MediaCategory,
  UserSearchFilters,
} from "@/features/user/_shared/shell/userSidebar.types";
import "./userSidebar.css";

type UserSidebarProps = {
  className?: string;
  onSearch?: (filters: UserSearchFilters) => void;
  onEventSelect?: (eventId: string, slug: string) => void;
  onMediaCategorySelect?: (category: MediaCategory) => void;
};

function formatCompactCount(value: number): string {
  if (value >= 1000) {
    const compact = value / 1000;
    const rounded = compact >= 10 ? Math.round(compact) : Math.round(compact * 10) / 10;
    return `${rounded}K`;
  }
  return String(value);
}

type SidebarSectionProps = {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

function SidebarSection({ title, defaultOpen = true, children }: SidebarSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="user-sidebar__section">
      <button
        type="button"
        className="user-sidebar__section-toggle"
        data-open={open}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <span>{title}</span>
        <ChevronDown className="size-3.5" strokeWidth={1.75} />
      </button>
      {open && <div className="user-sidebar__section-content">{children}</div>}
    </section>
  );
}

type FilterChipsProps = {
  label: string;
  chips: { id: string | null; label: string }[];
  activeId: string | null;
  onChange: (id: string | null) => void;
  resolveLabel: (chip: { id: string | null; label: string }) => string;
};

function FilterChips({
  label,
  chips,
  activeId,
  onChange,
  resolveLabel,
}: FilterChipsProps) {
  return (
    <div className="user-sidebar__filter-block">
      <span className="user-sidebar__filter-label">{label}</span>
      <div className="user-sidebar__chips">
        {chips.map((chip) => (
          <button
            key={chip.id ?? "all"}
            type="button"
            className="user-sidebar__chip"
            data-active={activeId === chip.id}
            onClick={() => onChange(chip.id)}
          >
            {resolveLabel(chip)}
          </button>
        ))}
      </div>
    </div>
  );
}

const MEDIA_ITEMS: {
  category: MediaCategory;
  icon: typeof FileText;
  labelKey: "articles" | "images" | "videos" | "documents";
}[] = [
  { category: "articles", icon: FileText, labelKey: "articles" },
  { category: "images", icon: Image, labelKey: "images" },
  { category: "videos", icon: Video, labelKey: "videos" },
  { category: "documents", icon: BookOpen, labelKey: "documents" },
];

export function UserSidebar({
  className,
  onSearch,
  onEventSelect,
  onMediaCategorySelect,
}: UserSidebarProps) {
  const { t } = useI18n();
  const { loading, periods, tags, featuredEvents, mediaCounts } = useUserSidebarData();
  const [keyword, setKeyword] = useState("");
  const [periodId, setPeriodId] = useState<string | null>(null);
  const [tagId, setTagId] = useState<string | null>(null);

  const resolveChipLabel = useMemo(
    () => (chip: { id: string | null; label: string }) =>
      chip.label === "all" ? t("user_sidebar.filter_all") : chip.label,
    [t]
  );

  const handleSearch = () => {
    onSearch?.({ keyword: keyword.trim(), periodId, tagId });
  };

  return (
    <aside className={cn("user-sidebar", className)}>
      <div className="user-sidebar__body">
        <SidebarSection title={t("user_sidebar.search_section")}>
          <div className="user-sidebar__search-wrap">
            <Search className="user-sidebar__search-icon size-4" strokeWidth={1.75} />
            <input
              type="search"
              className="user-sidebar__search-input"
              placeholder={t("user_sidebar.search_placeholder")}
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleSearch();
                }
              }}
            />
          </div>

          {loading ? (
            <div className="user-sidebar__skeleton" />
          ) : (
            <>
              <FilterChips
                label={t("user_sidebar.period_label")}
                chips={periods}
                activeId={periodId}
                onChange={setPeriodId}
                resolveLabel={resolveChipLabel}
              />
              <FilterChips
                label={t("user_sidebar.event_label")}
                chips={tags}
                activeId={tagId}
                onChange={setTagId}
                resolveLabel={resolveChipLabel}
              />
            </>
          )}

          <button type="button" className="user-sidebar__search-btn" onClick={handleSearch}>
            <Filter className="size-3.5" strokeWidth={1.75} />
            {t("user_sidebar.search_button")}
          </button>
        </SidebarSection>

        <SidebarSection title={t("user_sidebar.media_section")}>
          <div className="user-sidebar__media-grid">
            {MEDIA_ITEMS.map(({ category, icon: Icon, labelKey }) => (
              <button
                key={category}
                type="button"
                className="user-sidebar__media-card"
                onClick={() => onMediaCategorySelect?.(category)}
              >
                <Icon className="user-sidebar__media-icon size-4" strokeWidth={1.75} />
                <span className="user-sidebar__media-title">
                  {t(`user_sidebar.media.${labelKey}`)}
                </span>
                <span className="user-sidebar__media-count">
                  {loading || !mediaCounts
                    ? "—"
                    : t("user_sidebar.media_count", {
                        count: formatCompactCount(mediaCounts[category]),
                      })}
                </span>
              </button>
            ))}
          </div>
        </SidebarSection>

        <SidebarSection title={t("user_sidebar.featured_section")}>
          <div className="user-sidebar__events">
            {loading && (
              <>
                <div className="user-sidebar__skeleton" />
                <div className="user-sidebar__skeleton" />
              </>
            )}
            {!loading && featuredEvents.length === 0 && (
              <p className="user-sidebar__empty">{t("user_sidebar.no_events")}</p>
            )}
            {!loading &&
              featuredEvents.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  className="user-sidebar__event-item"
                  onClick={() => onEventSelect?.(event.id, event.slug)}
                >
                  <div className="user-sidebar__event-meta">
                    <Calendar className="size-3 text-brand-gold" strokeWidth={1.75} />
                    <span className="user-sidebar__event-year">{event.year}</span>
                  </div>
                  <p className="user-sidebar__event-title">{event.title}</p>
                </button>
              ))}
          </div>
        </SidebarSection>
      </div>
    </aside>
  );
}
