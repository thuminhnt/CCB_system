import { Download, Film, Paperclip, Play } from "lucide-react";
import type { MediaFile } from "@/shared/media/media.types";
import type { LibraryEventMedia } from "@/features/user/library/libraryEventGrouping";
import { useI18n } from "@/i18n/I18nProvider";
import { formatFileSize } from "@/lib/formatFileSize";
import { resolveMediaUrl } from "@/lib/mediaUrl";

type HistoryMediaShowcaseProps = {
  eventTitle: string;
  yearLabel: string;
  split: LibraryEventMedia;
  onOpenLightbox: (items: MediaFile[], index: number, title: string) => void;
};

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

export function HistoryMediaShowcase({
  eventTitle,
  yearLabel,
  split,
  onOpenLightbox,
}: HistoryMediaShowcaseProps) {
  const { t, locale } = useI18n();
  const visuals = [...split.images, ...split.videos];
  const heroImage = split.images[0];
  const sideImage = split.images[1] ?? split.images[0];
  const heroVideo = split.videos[0];
  const heroDoc = split.documents[0];

  if (visuals.length === 0 && !heroDoc) {
    return null;
  }

  const openVisual = (file: MediaFile) => {
    const index = visuals.indexOf(file);
    if (index >= 0) onOpenLightbox(visuals, index, eventTitle);
  };

  return (
    <section className="uc-history-showcase" aria-label={t("user_history.media_section")}>
      <div className="uc-history-showcase__grid">
        {heroImage ? (
          <button
            type="button"
            className="uc-history-showcase__card uc-history-showcase__card--main"
            aria-label={t("user_library.view_media", { name: heroImage.originalName })}
            onClick={() => openVisual(heroImage)}
          >
            <img
              src={resolveMediaUrl(heroImage.fileUrl) ?? undefined}
              alt=""
              loading="lazy"
              className="uc-history-showcase__img"
            />
            <span className="uc-history-showcase__year">{yearLabel}</span>
            <span className="uc-history-showcase__caption">{heroImage.originalName}</span>
          </button>
        ) : null}

        <div className="uc-history-showcase__side">
          {sideImage && sideImage !== heroImage ? (
            <button
              type="button"
              className="uc-history-showcase__card uc-history-showcase__card--photo"
              aria-label={t("user_library.view_media", { name: sideImage.originalName })}
              onClick={() => openVisual(sideImage)}
            >
              <img
                src={resolveMediaUrl(sideImage.fileUrl) ?? undefined}
                alt=""
                loading="lazy"
                className="uc-history-showcase__img"
              />
              <span className="uc-history-showcase__caption">{sideImage.originalName}</span>
            </button>
          ) : null}

          {heroVideo ? (
            <button
              type="button"
              className="uc-history-showcase__card uc-history-showcase__card--video"
              aria-label={t("user_library.play_video", { name: heroVideo.originalName })}
              onClick={() => openVisual(heroVideo)}
            >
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
              <span className="uc-history-showcase__caption">
                <Film className="size-3 shrink-0" strokeWidth={1.75} />
                {heroVideo.originalName}
              </span>
            </button>
          ) : null}
        </div>

        {heroDoc ? (
          <a
            href={resolveMediaUrl(heroDoc.fileUrl) ?? heroDoc.fileUrl}
            className="uc-history-showcase__card uc-history-showcase__card--doc"
            download={heroDoc.originalName}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="uc-history-showcase__doc-icon" aria-hidden>
              <Paperclip className="size-4" strokeWidth={1.75} />
            </span>
            <span className="uc-history-showcase__doc-body">
              <span className="uc-history-showcase__doc-title">{heroDoc.originalName}</span>
              <span className="uc-history-showcase__doc-meta">
                {formatFileSize(heroDoc.fileSize, locale, t)}
              </span>
            </span>
            <Download className="uc-history-showcase__doc-dl size-4 shrink-0" strokeWidth={1.75} />
          </a>
        ) : null}
      </div>
    </section>
  );
}
