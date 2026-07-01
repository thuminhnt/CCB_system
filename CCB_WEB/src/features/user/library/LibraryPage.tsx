import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink, Film, ImageIcon, Paperclip } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import type { MediaFile } from "@/shared/media/media.types";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { LibraryVisualFilters } from "@/features/user/library/LibraryVisualFilters";
import {
  collectLibraryEventOptions,
  collectLibraryPeriodOptions,
  filterLibraryGroups,
  groupLibraryMediaByPeriod,
  type LibraryVisualFilters as LibraryVisualFiltersState,
} from "@/features/user/library/libraryEventGrouping";
import { useLibraryVisualData } from "@/features/user/library/useLibraryVisualData";
import { ContentLoadingState, SegmentToggle } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatFileSize } from "@/lib/formatFileSize";
import { cn } from "@/lib/utils";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import "@/features/user/library/libraryPage.css";

const LIBRARY_CATEGORIES = ["images", "videos", "documents"] as const;
type LibraryCategory = (typeof LIBRARY_CATEGORIES)[number];

const CATEGORY_ICONS = {
  images: ImageIcon,
  videos: Film,
  documents: Paperclip,
} as const;

function isImageFile(file: MediaFile): boolean {
  return file.fileType.toLowerCase().includes("image");
}

function isVisualCategory(category: LibraryCategory): category is "images" | "videos" {
  return category === "images" || category === "videos";
}

function resolveLibraryCategory(raw: string | null): LibraryCategory {
  if (raw && LIBRARY_CATEGORIES.includes(raw as LibraryCategory)) {
    return raw as LibraryCategory;
  }
  return "images";
}

function readVisualFilters(searchParams: URLSearchParams): LibraryVisualFiltersState {
  return {
    keyword: searchParams.get("q") ?? "",
    periodId: searchParams.get("periodId"),
    eventId: searchParams.get("eventId"),
  };
}

function extractYouTubeThumbnail(url: string): string | null {
  try {
    const parsed = new URL(url);
    let videoId: string | null = null;

    if (
      parsed.hostname.includes("youtube.com") &&
      parsed.pathname === "/watch" &&
      parsed.searchParams.has("v")
    ) {
      videoId = parsed.searchParams.get("v");
    } else if (
      parsed.hostname === "youtu.be" ||
      parsed.hostname.endsWith(".youtu.be")
    ) {
      videoId = parsed.pathname.replace(/^\//, "").split("/")[0] ?? null;
    }

    if (!videoId) return null;
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  } catch {
    return null;
  }
}

export function LibraryPage() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = resolveLibraryCategory(searchParams.get("category"));
  const visualCategory = isVisualCategory(category) ? category : null;
  const [appliedFilters, setAppliedFilters] = useState<LibraryVisualFiltersState>(() =>
    readVisualFilters(searchParams)
  );
  const rootRef = useRef<HTMLDivElement>(null);

  const { media, events, periods, loading } = useLibraryVisualData({
    category,
    loadEvents: visualCategory != null,
    loadFailedKey: "user_library.load_failed",
    t,
  });

  const categoryOptions = useMemo(
    () =>
      LIBRARY_CATEGORIES.map((item) => ({
        value: item,
        label: t(`user_library.categories.${item}`),
      })),
    [t]
  );

  const groupedMedia = useMemo(() => {
    if (!visualCategory) return [];
    return groupLibraryMediaByPeriod(
      media,
      events,
      periods,
      t("user_library.uncategorized_period"),
      t("user_library.unknown_event")
    );
  }, [media, events, periods, visualCategory, t]);

  const filteredGroups = useMemo(
    () => filterLibraryGroups(groupedMedia, appliedFilters),
    [groupedMedia, appliedFilters]
  );

  const periodOptions = useMemo(
    () => collectLibraryPeriodOptions(groupedMedia, periods),
    [groupedMedia, periods]
  );

  const eventOptions = useMemo(
    () => collectLibraryEventOptions(groupedMedia),
    [groupedMedia]
  );

  const totalVisibleMedia = useMemo(
    () =>
      filteredGroups.reduce(
        (count, group) =>
          count + group.events.reduce((eventCount, entry) => eventCount + entry.media.length, 0),
        0
      ),
    [filteredGroups]
  );

  useEffect(() => {
    setAppliedFilters(readVisualFilters(searchParams));
  }, [searchParams]);

  useReveal(rootRef, {}, [loading, category, totalVisibleMedia, appliedFilters]);

  const setCategory = (next: LibraryCategory) => {
    const params = new URLSearchParams(searchParams);
    if (next === "images") params.delete("category");
    else params.set("category", next);
    if (!isVisualCategory(next)) {
      params.delete("q");
      params.delete("periodId");
      params.delete("eventId");
    }
    setSearchParams(params);
  };

  const applyVisualFilters = (next: LibraryVisualFiltersState) => {
    const params = new URLSearchParams(searchParams);
    const trimmed = next.keyword.trim();
    if (trimmed) params.set("q", trimmed);
    else params.delete("q");
    if (next.periodId) params.set("periodId", next.periodId);
    else params.delete("periodId");
    if (next.eventId) params.set("eventId", next.eventId);
    else params.delete("eventId");
    setSearchParams(params);
    setAppliedFilters(next);
  };

  return (
    <>
      <PageMeta title={t("user_library.title")} description={t("user_library.description")} />
      <UserPortalPageShell
        rootRef={rootRef}
        eyebrow={t("user_library.eyebrow")}
        title={t("user_library.title")}
        centerBandActions
        actions={
          <SegmentToggle
            variant="chrome"
            value={category}
            onChange={setCategory}
            options={categoryOptions}
            ariaLabel={t("user_library.categories_label")}
          />
        }
      >
        <div
          key={category}
          className={loading ? "uc-portal-panel uc-portal-panel--loading" : "uc-portal-panel"}
        >
          {visualCategory ? (
            <>
              <LibraryVisualFilters
                filters={appliedFilters}
                periodOptions={periodOptions}
                eventOptions={eventOptions}
                onApply={applyVisualFilters}
              />
              {loading ? (
                <ContentLoadingState variant="portal" />
              ) : totalVisibleMedia === 0 ? (
                <div className="uc-portal-empty">{t("user_library.empty_filtered")}</div>
              ) : (
                <div className="uc-library-groups">
                  {filteredGroups.map((group) => (
                    <section key={group.periodId ?? "uncategorized"} className="uc-library-period">
                      <p className="uc-library-period__meta">{t("user_library.period_label")}</p>
                      <h2 className="uc-library-period__title">{group.periodName}</h2>
                      {group.events.map((entry) => (
                        <div key={entry.event.id} className="uc-library-event">
                          <h3 className="uc-library-event__title">{entry.event.title}</h3>
                          <ul className="uc-portal-bento">
                            {entry.media.map((file) => (
                              <LibraryBentoItem
                                key={file.id}
                                file={file}
                                category={visualCategory}
                              />
                            ))}
                          </ul>
                        </div>
                      ))}
                    </section>
                  ))}
                </div>
              )}
            </>
          ) : loading ? (
            <ContentLoadingState variant="portal" />
          ) : media.length === 0 ? (
            <div className="uc-portal-empty">{t("user_library.empty")}</div>
          ) : (
            <ul className="uc-portal-media-list">
              {media.map((file) => (
                <LibraryMediaRow key={file.id} file={file} category={category} />
              ))}
            </ul>
          )}
        </div>
      </UserPortalPageShell>
    </>
  );
}

function LibraryBentoItem({
  file,
  category,
}: {
  file: MediaFile;
  category: "images" | "videos";
}) {
  const { t, locale } = useI18n();
  const url = resolveMediaUrl(file.fileUrl);
  const Icon = CATEGORY_ICONS[category];
  const youtubeThumbnail =
    category === "videos" && url ? extractYouTubeThumbnail(url) : null;
  const sizeLabel =
    file.fileSize > 0 ? formatFileSize(file.fileSize, locale, t) : null;
  const showMetadata = category !== "images";

  const openLabel = t("user_library.view_media", { name: file.originalName });

  return (
    <li className="uc-portal-bento__item">
      <a
        href={url ?? undefined}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={openLabel}
        className={cn(
          "uc-portal-bento__card",
          category === "images" && "uc-portal-bento__card--image-only"
        )}
      >
        {isImageFile(file) && url ? (
          <div className="uc-portal-bento__thumb">
            <img src={url} alt="" loading="lazy" />
          </div>
        ) : youtubeThumbnail ? (
          <div className="uc-portal-bento__thumb">
            <img src={youtubeThumbnail} alt="" loading="lazy" />
          </div>
        ) : (
          <div className="uc-portal-bento__icon-wrap">
            <Icon className="size-8" strokeWidth={1.5} />
          </div>
        )}
        {showMetadata ? (
          <div className="uc-portal-bento__body">
            <p className="uc-portal-bento__name">{file.originalName}</p>
            <p className="uc-portal-bento__meta">
              {file.fileType}
              {sizeLabel ? ` · ${sizeLabel}` : ""}
            </p>
          </div>
        ) : null}
      </a>
    </li>
  );
}

function LibraryMediaRow({
  file,
  category,
}: {
  file: MediaFile;
  category: LibraryCategory;
}) {
  const { t, locale } = useI18n();
  const url = resolveMediaUrl(file.fileUrl);
  const Icon = CATEGORY_ICONS[category];
  const sizeLabel =
    file.fileSize > 0 ? formatFileSize(file.fileSize, locale, t) : null;

  const openLabel =
    category === "documents"
      ? t("user_library.download_file", { name: file.originalName })
      : t("user_library.view_media", { name: file.originalName });

  return (
    <li className="uc-portal-media-row">
      <div className="shrink-0">
        {isImageFile(file) && url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={openLabel}
            className="block overflow-hidden rounded-lg ring-1 ring-[var(--uc-canvas-line)]"
          >
            <img src={url} alt="" loading="lazy" className="size-14 object-cover" />
          </a>
        ) : (
          <div className="flex size-14 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--uc-canvas-red)_8%,var(--uc-canvas-paper))]">
            <Icon className="size-6 text-[var(--uc-canvas-red)]" strokeWidth={1.5} />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={openLabel}
            className="inline-flex max-w-full items-center gap-1.5 truncate text-sm font-medium text-[var(--uc-canvas-ink)] underline-offset-4 hover:text-[var(--uc-canvas-red)] hover:underline"
          >
            <span className="truncate">{file.originalName}</span>
            <ExternalLink className="size-3 shrink-0" />
          </a>
        ) : (
          <span className="truncate text-sm font-medium text-[var(--uc-canvas-ink)]">
            {file.originalName}
          </span>
        )}
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--uc-canvas-ink-muted)]">
          <span>{file.fileType}</span>
          {sizeLabel ? <span>{sizeLabel}</span> : null}
        </div>
      </div>
    </li>
  );
}
