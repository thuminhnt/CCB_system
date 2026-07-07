import { Link } from "react-router-dom";
import { ChevronRight, Download, FileText, Play, Star } from "lucide-react";
import type { MediaFile } from "@/shared/media/media.types";
import type { LibraryEventMedia } from "@/features/user/library/libraryEventGrouping";
import { CardEmptyState } from "@/shared/ui";
import { useI18n } from "@/i18n/I18nProvider";import { formatFileSize } from "@/lib/formatFileSize";
import { resolveMediaUrl } from "@/lib/mediaUrl";

type HistoryMediaShowcaseProps = {
  eventId: string;
  eventTitle: string;
  yearLabel: string;
  split: LibraryEventMedia;
  onOpenLightbox: (items: MediaFile[], index: number, title: string) => void;
};

type ShowcaseItemCount = 1 | 2 | 3 | 4;

function resolveItemCount(
  hasMain: boolean,
  hasSidePhoto: boolean,
  hasVideo: boolean,
  hasDoc: boolean
): ShowcaseItemCount | null {
  const count =
    (hasMain ? 1 : 0) +
    (hasSidePhoto ? 1 : 0) +
    (hasVideo ? 1 : 0) +
    (hasDoc ? 1 : 0);
  if (count === 0) return null;
  return count as ShowcaseItemCount;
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

function fileExtensionLabel(name: string, fallback: string): string {
  const ext = name.split(".").pop()?.trim();
  if (!ext) return fallback;
  return ext.toUpperCase();
}
export function HistoryMediaShowcase({
  eventId,
  eventTitle,
  yearLabel,
  split,
  onOpenLightbox,
}: HistoryMediaShowcaseProps) {
  const { t, locale } = useI18n();
  const visuals = [...split.images, ...split.videos];
  const heroImage = split.images[0];
  const sidePhoto =
    split.images.find((_file, index) => index > 0) ?? null;
  const heroVideo = split.videos[0];
  const heroDoc = split.documents[0];

  const hasSidePhoto = sidePhoto != null;
  const hasVideo = heroVideo != null;
  const hasMain = heroImage != null;
  const hasDoc = heroDoc != null;

  const itemCount = resolveItemCount(hasMain, hasSidePhoto, hasVideo, hasDoc);
  const extensionFallback = t("user_library.file_extension_fallback");

  const sectionHeader = (
    <header className="uc-history-related__head">
      <h2 id="uc-history-related-title" className="uc-history-related__label">
        <Star className="uc-history-related__label-icon size-3.5" strokeWidth={1.75} />
        {t("user_history.related_section")}
      </h2>
      <span className="uc-history-related__rule" aria-hidden="true" />
      <Link
        to={`/library?eventId=${encodeURIComponent(eventId)}`}
        className="uc-history-related__view-all"
      >
        {t("user_history.view_all_media")}
        <ChevronRight className="size-3.5 shrink-0" strokeWidth={1.75} />
      </Link>
    </header>
  );

  if (itemCount == null) {
    return (
      <section className="uc-history-related" aria-labelledby="uc-history-related-title">
        {sectionHeader}
        <CardEmptyState bordered={false} className="uc-history-empty min-h-28">
          {t("user_history.media_section_empty")}
        </CardEmptyState>
      </section>
    );
  }
  const openVisual = (file: MediaFile) => {
    const index = visuals.indexOf(file);
    if (index >= 0) onOpenLightbox(visuals, index, eventTitle);
  };

  const imageMeta = t("user_history.media_kind_image");
  const videoMeta = t("user_history.media_kind_video");

  return (
    <section className="uc-history-related" aria-labelledby="uc-history-related-title">
      {sectionHeader}
      <div
        className={`uc-history-showcase__grid uc-history-showcase__grid--count-${itemCount}`}
      >
        {heroImage ? (
          <button
            type="button"
            className="uc-history-showcase__card uc-history-showcase__card--main"
            aria-label={t("user_library.view_media", { name: heroImage.originalName })}
            onClick={() => openVisual(heroImage)}
          >
            <span className="uc-history-showcase__badge uc-history-showcase__badge--image">
              {t("user_library.media_type.images")}
            </span>
            <span className="uc-history-showcase__year">{yearLabel}</span>
            <img
              src={resolveMediaUrl(heroImage.fileUrl) ?? undefined}
              alt=""
              loading="lazy"
              className="uc-history-showcase__img"
            />
            <div className="uc-history-showcase__overlay-foot">
              <p className="uc-history-showcase__overlay-title">{heroImage.originalName}</p>
              <p className="uc-history-showcase__overlay-meta">{imageMeta}</p>
            </div>
          </button>
        ) : null}

        {sidePhoto ? (
          <button
            type="button"
            className="uc-history-showcase__card uc-history-showcase__card--photo"
            aria-label={t("user_library.view_media", { name: sidePhoto.originalName })}
            onClick={() => openVisual(sidePhoto)}
          >
            <span className="uc-history-showcase__badge uc-history-showcase__badge--image">
              {t("user_library.media_type.images")}
            </span>
            <img
              src={resolveMediaUrl(sidePhoto.fileUrl) ?? undefined}
              alt=""
              loading="lazy"
              className="uc-history-showcase__img"
            />
            <div className="uc-history-showcase__overlay-foot">
              <p className="uc-history-showcase__overlay-title">{sidePhoto.originalName}</p>
              <p className="uc-history-showcase__overlay-meta">{imageMeta}</p>
            </div>
          </button>
        ) : null}

        {heroVideo ? (
          <button
            type="button"
            className="uc-history-showcase__card uc-history-showcase__card--video"
            aria-label={t("user_library.play_video", { name: heroVideo.originalName })}
            onClick={() => openVisual(heroVideo)}
          >
            <span className="uc-history-showcase__badge uc-history-showcase__badge--video">
              {t("user_library.media_type.videos")}
            </span>
            {(() => {
              const thumb =
                extractYouTubeThumbnail(heroVideo.fileUrl) ??
                resolveMediaUrl(heroVideo.fileUrl);
              return thumb ? (
                <img src={thumb} alt="" loading="lazy" className="uc-history-showcase__img" />
              ) : (
                <span className="uc-history-showcase__placeholder" aria-hidden />
              );
            })()}
            <span className="uc-history-showcase__play" aria-hidden>
              <Play className="size-5 fill-current" strokeWidth={0} />
            </span>
            <div className="uc-history-showcase__overlay-foot">
              <p className="uc-history-showcase__overlay-title">{heroVideo.originalName}</p>
              <p className="uc-history-showcase__overlay-meta">{videoMeta}</p>
            </div>
          </button>
        ) : null}

        {heroDoc ? (
          <a
            href={resolveMediaUrl(heroDoc.fileUrl) ?? heroDoc.fileUrl}
            className="uc-history-showcase__card uc-history-showcase__card--doc"
            download={heroDoc.originalName}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("user_library.download_file", { name: heroDoc.originalName })}
          >
            <span className="uc-history-showcase__badge uc-history-showcase__badge--doc">
              {fileExtensionLabel(heroDoc.originalName, extensionFallback)}
            </span>            <FileText
              className="uc-history-showcase__doc-hero-icon size-8"
              strokeWidth={1.5}
              aria-hidden
            />
            <div className="uc-history-showcase__doc-foot">
              <p className="uc-history-showcase__doc-title">{heroDoc.originalName}</p>
              <p className="uc-history-showcase__doc-meta">
                {fileExtensionLabel(heroDoc.originalName, extensionFallback)} •{" "}
                {formatFileSize(heroDoc.fileSize, locale, t)}
              </p>            </div>
            <span className="uc-history-showcase__doc-dl" aria-hidden>
              <Download className="size-4" strokeWidth={1.75} />
            </span>
          </a>
        ) : null}
      </div>
    </section>
  );
}
