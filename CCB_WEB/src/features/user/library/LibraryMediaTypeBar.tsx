import { FileText, Grid3x3, ImageIcon, Play } from "lucide-react";
import type { LibraryMediaKind } from "@/features/user/library/libraryEventGrouping";
import { useI18n } from "@/i18n/I18nProvider";

const MEDIA_TYPE_FILTERS = ["all", "images", "videos", "documents"] as const;
export type LibraryMediaTypeFilter = (typeof MEDIA_TYPE_FILTERS)[number];

type LibraryMediaTypeBarProps = {
  value: LibraryMediaTypeFilter;
  onChange: (value: LibraryMediaTypeFilter) => void;
  counts: Record<LibraryMediaTypeFilter, number>;
  visibleCount: number;
};

const FILTER_ICONS = {
  all: Grid3x3,
  images: ImageIcon,
  videos: Play,
  documents: FileText,
} as const;

export function LibraryMediaTypeBar({
  value,
  onChange,
  counts,
  visibleCount,
}: LibraryMediaTypeBarProps) {
  const { t } = useI18n();

  return (
    <div className="uc-lib-typebar" data-reveal>
      <div className="uc-lib-typebar__pills" role="group" aria-label={t("user_library.media_type_label")}>
        {MEDIA_TYPE_FILTERS.map((filter) => {
          const Icon = FILTER_ICONS[filter];
          const active = value === filter;
          return (
            <button
              key={filter}
              type="button"
              className={[
                "uc-lib-typebar__pill",
                active ? "uc-lib-typebar__pill--active" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-pressed={active}
              onClick={() => onChange(filter)}
            >
              <Icon className="size-3.5" strokeWidth={1.75} />
              <span>{t(`user_library.media_type.${filter}`)}</span>
              <span className="uc-lib-typebar__count">{counts[filter]}</span>
            </button>
          );
        })}
      </div>
      <p className="uc-lib-typebar__summary">
        {t("user_library.showing_media", { count: visibleCount })}
      </p>
    </div>
  );
}

export function showLibraryMediaKind(
  filter: LibraryMediaTypeFilter,
  kind: LibraryMediaKind
): boolean {
  return filter === "all" || filter === kind;
}
