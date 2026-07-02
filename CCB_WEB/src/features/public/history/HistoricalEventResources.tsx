import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Download, Film, ImageIcon, Paperclip, Play } from "lucide-react";
import type { MediaFile } from "@/shared/media/media.types";
import {
  splitEventMedia,
} from "@/features/user/library/libraryEventGrouping";
import { LibraryMediaLightbox } from "@/features/user/library/LibraryMediaLightbox";
import { formatFileSize } from "@/lib/formatFileSize";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/user/library/libraryPage.css";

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

type HistoricalEventResourcesProps = {
  media: MediaFile[];
  eventId: string;
  eventTitle: string;
};

/**
 * Full "resources" block for a historical event detail page: shows every image,
 * video, and document tied to the event, with an in-app lightbox and a
 * cross-link to the same event pre-filtered in the digital library.
 */
export function HistoricalEventResources({
  media,
  eventId,
  eventTitle,
}: HistoricalEventResourcesProps) {
  const { t, locale } = useI18n();
  const split = useMemo(() => splitEventMedia(media), [media]);
  const visuals = useMemo(
    () => [...split.images, ...split.videos],
    [split.images, split.videos]
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (media.length === 0) return null;

  return (
    <section className="uc-history-resources" data-reveal>
      <header className="uc-history-resources__head">
        <div>
          <p className="uc-history-resources__kicker">
            {t("public.history.resources_kicker")}
          </p>
          <h2 className="uc-history-resources__title">
            {t("public.history.resources")}
          </h2>
        </div>
        <Link
          to={`/library?eventId=${encodeURIComponent(eventId)}`}
          className="uc-library-event__link"
        >
          {t("public.history.open_in_library")}
          <ArrowRight className="size-3.5" strokeWidth={1.75} />
        </Link>
      </header>

      {split.images.length > 0 ? (
        <div className="uc-library-section">
          <p className="uc-library-section__label">
            <ImageIcon className="size-3.5" strokeWidth={1.75} />
            {t("public.history.resources_images")}
          </p>
          <ul className="uc-portal-bento">
            {split.images.map((file) => {
              const url = resolveMediaUrl(file.fileUrl);
              return (
                <li key={file.id} className="uc-portal-bento__item">
                  <button
                    type="button"
                    className="uc-portal-bento__card uc-portal-bento__card--image-only"
                    aria-label={file.originalName}
                    onClick={() => setLightboxIndex(visuals.indexOf(file))}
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

      {split.videos.length > 0 ? (
        <div className="uc-library-section">
          <p className="uc-library-section__label">
            <Film className="size-3.5" strokeWidth={1.75} />
            {t("public.history.resources_videos")}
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
                    aria-label={file.originalName}
                    onClick={() => setLightboxIndex(visuals.indexOf(file))}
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

      {split.documents.length > 0 ? (
        <div className="uc-library-section">
          <p className="uc-library-section__label">
            <Paperclip className="size-3.5" strokeWidth={1.75} />
            {t("public.history.resources_documents")}
          </p>
          <ul className="uc-library-docs">
            {split.documents.map((file) => {
              const url = resolveMediaUrl(file.fileUrl);
              const sizeLabel =
                file.fileSize > 0 ? formatFileSize(file.fileSize, locale, t) : null;
              return (
                <li key={file.id} className="uc-library-doc">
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
            })}
          </ul>
        </div>
      ) : null}

      <LibraryMediaLightbox
        open={lightboxIndex != null}
        onOpenChange={(open) => {
          if (!open) setLightboxIndex(null);
        }}
        items={visuals}
        activeIndex={lightboxIndex ?? 0}
        onActiveIndexChange={setLightboxIndex}
        eventTitle={eventTitle}
      />
    </section>
  );
}
