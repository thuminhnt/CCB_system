import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Download, Film, ImageIcon, Paperclip, Play } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import type { MediaFile } from "@/shared/media/media.types";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { LibraryVisualFilters } from "@/features/user/library/LibraryVisualFilters";
import { LibraryMediaLightbox } from "@/features/user/library/LibraryMediaLightbox";
import {
  collectLibraryEventOptions,
  collectLibraryPeriodOptions,
  filterLibraryGroups,
  groupLibraryMediaByPeriod,
  splitEventMedia,
  type LibraryEventMedia,
  type LibraryMediaKind,
  type LibraryVisualFilters as LibraryVisualFiltersState,
} from "@/features/user/library/libraryEventGrouping";
import { useLibraryVisualData } from "@/features/user/library/useLibraryVisualData";
import { ContentLoadingState, SegmentToggle } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatFileSize } from "@/lib/formatFileSize";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import "@/features/user/library/libraryPage.css";

const MEDIA_TYPE_FILTERS = ["all", "images", "videos", "documents"] as const;
type MediaTypeFilter = (typeof MEDIA_TYPE_FILTERS)[number];

type LightboxState = {
  items: MediaFile[];
  index: number;
  title: string;
};

function resolveMediaTypeFilter(raw: string | null): MediaTypeFilter {
  if (raw && MEDIA_TYPE_FILTERS.includes(raw as MediaTypeFilter)) {
    return raw as MediaTypeFilter;
  }
  return "all";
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

function showKind(filter: MediaTypeFilter, kind: LibraryMediaKind): boolean {
  return filter === "all" || filter === kind;
}

export function LibraryPage() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const mediaType = resolveMediaTypeFilter(searchParams.get("type"));
  const [appliedFilters, setAppliedFilters] = useState<LibraryVisualFiltersState>(() =>
    readVisualFilters(searchParams)
  );
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const { media, events, periods, loading } = useLibraryVisualData({
    loadFailedKey: "user_library.load_failed",
    t,
  });

  const mediaTypeOptions = useMemo(
    () =>
      MEDIA_TYPE_FILTERS.map((item) => ({
        value: item,
        label: t(`user_library.media_type.${item}`),
      })),
    [t]
  );

  const publishedEventIds = useMemo(
    () => new Set(events.map((event) => event.id)),
    [events]
  );

  const groupedMedia = useMemo(
    () =>
      groupLibraryMediaByPeriod(
        media,
        events,
        periods,
        t("user_library.uncategorized_period"),
        t("user_library.unknown_event")
      ),
    [media, events, periods, t]
  );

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

  const displayGroups = useMemo(() => {
    return filteredGroups
      .map((group) => ({
        ...group,
        events: group.events
          .map((entry) => {
            const split = splitEventMedia(entry.media);
            const visibleCount =
              (showKind(mediaType, "images") ? split.images.length : 0) +
              (showKind(mediaType, "videos") ? split.videos.length : 0) +
              (showKind(mediaType, "documents") ? split.documents.length : 0);
            return { entry, split, visibleCount };
          })
          .filter((item) => item.visibleCount > 0),
      }))
      .filter((group) => group.events.length > 0);
  }, [filteredGroups, mediaType]);

  const totalVisibleMedia = useMemo(
    () =>
      displayGroups.reduce(
        (count, group) =>
          count + group.events.reduce((sum, item) => sum + item.visibleCount, 0),
        0
      ),
    [displayGroups]
  );

  useEffect(() => {
    setAppliedFilters(readVisualFilters(searchParams));
  }, [searchParams]);

  useReveal(rootRef, {}, [loading, mediaType, totalVisibleMedia, appliedFilters]);

  const setMediaType = (next: MediaTypeFilter) => {
    const params = new URLSearchParams(searchParams);
    if (next === "all") params.delete("type");
    else params.set("type", next);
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

  const openLightbox = (items: MediaFile[], index: number, title: string) => {
    setLightbox({ items, index, title });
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
            value={mediaType}
            onChange={setMediaType}
            options={mediaTypeOptions}
            ariaLabel={t("user_library.media_type_label")}
          />
        }
      >
        <div className={loading ? "uc-portal-panel uc-portal-panel--loading" : "uc-portal-panel"}>
          <LibraryVisualFilters
            filters={appliedFilters}
            periodOptions={periodOptions}
            eventOptions={eventOptions}
            onApply={applyVisualFilters}
          />
          {loading ? (
            <ContentLoadingState variant="portal" />
          ) : totalVisibleMedia === 0 ? (
            <div className="uc-portal-empty">
              {media.length === 0 ? t("user_library.empty") : t("user_library.empty_filtered")}
            </div>
          ) : (
            <div className="uc-library-groups">
              {displayGroups.map((group) => (
                <section key={group.periodId ?? "uncategorized"} className="uc-library-period">
                  <p className="uc-library-period__meta">{t("user_library.period_label")}</p>
                  <h2 className="uc-library-period__title">{group.periodName}</h2>
                  {group.events.map(({ entry, split }) => (
                    <LibraryEventBlock
                      key={entry.event.id}
                      title={entry.event.title}
                      slug={
                        publishedEventIds.has(entry.event.id) ? entry.event.slug : null
                      }
                      split={split}
                      mediaType={mediaType}
                      onOpenLightbox={openLightbox}
                    />
                  ))}
                </section>
              ))}
            </div>
          )}
        </div>
      </UserPortalPageShell>

      <LibraryMediaLightbox
        open={lightbox != null}
        onOpenChange={(open) => {
          if (!open) setLightbox(null);
        }}
        items={lightbox?.items ?? []}
        activeIndex={lightbox?.index ?? 0}
        onActiveIndexChange={(index) =>
          setLightbox((prev) => (prev ? { ...prev, index } : prev))
        }
        eventTitle={lightbox?.title ?? ""}
      />
    </>
  );
}

function LibraryEventBlock({
  title,
  slug,
  split,
  mediaType,
  onOpenLightbox,
}: {
  title: string;
  slug: string | null;
  split: LibraryEventMedia;
  mediaType: MediaTypeFilter;
  onOpenLightbox: (items: MediaFile[], index: number, title: string) => void;
}) {
  const { t } = useI18n();
  const visuals = useMemo(
    () => [...split.images, ...split.videos],
    [split.images, split.videos]
  );

  const counts: string[] = [];
  if (split.images.length > 0)
    counts.push(t("user_library.count_images", { count: split.images.length }));
  if (split.videos.length > 0)
    counts.push(t("user_library.count_videos", { count: split.videos.length }));
  if (split.documents.length > 0)
    counts.push(t("user_library.count_documents", { count: split.documents.length }));

  const showImages = showKind(mediaType, "images") && split.images.length > 0;
  const showVideos = showKind(mediaType, "videos") && split.videos.length > 0;
  const showDocuments = showKind(mediaType, "documents") && split.documents.length > 0;

  return (
    <article className="uc-library-event">
      <header className="uc-library-event__head">
        <div className="uc-library-event__heading">
          <h3 className="uc-library-event__title">{title}</h3>
          {counts.length > 0 ? (
            <p className="uc-library-event__counts">{counts.join(" · ")}</p>
          ) : null}
        </div>
        {slug ? (
          <Link to={`/history/${slug}`} className="uc-library-event__link">
            {t("user_library.view_event")}
            <ArrowRight className="size-3.5" strokeWidth={1.75} />
          </Link>
        ) : null}
      </header>

      {showImages ? (
        <div className="uc-library-section">
          <p className="uc-library-section__label">
            <ImageIcon className="size-3.5" strokeWidth={1.75} />
            {t("user_library.section_images")}
          </p>
          <ul className="uc-portal-bento">
            {split.images.map((file) => {
              const url = resolveMediaUrl(file.fileUrl);
              return (
                <li key={file.id} className="uc-portal-bento__item">
                  <button
                    type="button"
                    className="uc-portal-bento__card uc-portal-bento__card--image-only"
                    aria-label={t("user_library.view_media", { name: file.originalName })}
                    onClick={() =>
                      onOpenLightbox(visuals, visuals.indexOf(file), title)
                    }
                  >
                    {url ? (
                      <div className="uc-portal-bento__thumb">
                        <img src={url} alt="" loading="lazy" />
                      </div>
                    ) : (
                      <div className="uc-portal-bento__icon-wrap">
                        <ImageIcon className="size-8" strokeWidth={1.5} />
                      </div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {showVideos ? (
        <div className="uc-library-section">
          <p className="uc-library-section__label">
            <Film className="size-3.5" strokeWidth={1.75} />
            {t("user_library.section_videos")}
          </p>
          <ul className="uc-library-videos">
            {split.videos.map((file) => {
              const url = resolveMediaUrl(file.fileUrl);
              const thumb = url ? extractYouTubeThumbnail(url) : null;
              return (
                <li key={file.id} className="uc-library-videos__item">
                  <button
                    type="button"
                    className="uc-library-video-card"
                    aria-label={t("user_library.play_video", { name: file.originalName })}
                    onClick={() =>
                      onOpenLightbox(visuals, visuals.indexOf(file), title)
                    }
                  >
                    <div className="uc-library-video-card__thumb">
                      {thumb ? (
                        <img src={thumb} alt="" loading="lazy" />
                      ) : (
                        <Film className="size-8" strokeWidth={1.5} />
                      )}
                      <span className="uc-library-video-card__play">
                        <Play className="size-5" strokeWidth={2} fill="currentColor" />
                      </span>
                    </div>
                    <span className="uc-library-video-card__name">{file.originalName}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {showDocuments ? (
        <div className="uc-library-section">
          <p className="uc-library-section__label">
            <Paperclip className="size-3.5" strokeWidth={1.75} />
            {t("user_library.section_documents")}
          </p>
          <ul className="uc-library-docs">
            {split.documents.map((file) => (
              <LibraryDocumentRow key={file.id} file={file} />
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

function LibraryDocumentRow({ file }: { file: MediaFile }) {
  const { t, locale } = useI18n();
  const url = resolveMediaUrl(file.fileUrl);
  const sizeLabel = file.fileSize > 0 ? formatFileSize(file.fileSize, locale, t) : null;

  return (
    <li className="uc-library-doc">
      <span className="uc-library-doc__icon">
        <Paperclip className="size-5" strokeWidth={1.5} />
      </span>
      <div className="uc-library-doc__body">
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="uc-library-doc__name"
            aria-label={t("user_library.download_file", { name: file.originalName })}
          >
            <span className="truncate">{file.originalName}</span>
            <Download className="size-3.5 shrink-0" strokeWidth={1.75} />
          </a>
        ) : (
          <span className="uc-library-doc__name">{file.originalName}</span>
        )}
        <p className="uc-library-doc__meta">
          {file.fileType}
          {sizeLabel ? ` · ${sizeLabel}` : ""}
        </p>
      </div>
    </li>
  );
}
