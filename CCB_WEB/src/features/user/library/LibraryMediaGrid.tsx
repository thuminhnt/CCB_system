import { Download, Film, Paperclip, Play } from "lucide-react";
import type { MediaFile } from "@/shared/media/media.types";
import type { LibraryEventMedia } from "@/features/user/library/libraryEventGrouping";
import {
  showLibraryMediaKind,
  type LibraryMediaTypeFilter,
} from "@/features/user/library/LibraryMediaTypeBar";
import { useI18n } from "@/i18n/I18nProvider";
import { formatFileSize } from "@/lib/formatFileSize";
import { resolveMediaUrl } from "@/lib/mediaUrl";

type LibraryMediaGridProps = {
  title: string;
  split: LibraryEventMedia;
  mediaType: LibraryMediaTypeFilter;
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

export function LibraryMediaGrid({
  title,
  split,
  mediaType,
  onOpenLightbox,
}: LibraryMediaGridProps) {
  const { t } = useI18n();
  const visuals = [...split.images, ...split.videos];

  const showImages = showLibraryMediaKind(mediaType, "images") && split.images.length > 0;
  const showVideos = showLibraryMediaKind(mediaType, "videos") && split.videos.length > 0;
  const showDocuments =
    showLibraryMediaKind(mediaType, "documents") && split.documents.length > 0;

  if (!showImages && !showVideos && !showDocuments) return null;

  return (
    <div className="uc-lib-grid-wrap" data-reveal>
      {showImages ? (
        <ul className="uc-lib-grid">
          {split.images.map((file) => {
            const url = resolveMediaUrl(file.fileUrl);
            return (
              <li key={file.id} className="uc-lib-grid__item">
                <button
                  type="button"
                  className="uc-lib-grid__card"
                  aria-label={t("user_library.view_media", { name: file.originalName })}
                  onClick={() =>
                    onOpenLightbox(visuals, visuals.indexOf(file), title)
                  }
                >
                  {url ? (
                    <img src={url} alt="" loading="lazy" className="uc-lib-grid__img" />
                  ) : (
                    <span className="uc-lib-grid__placeholder" aria-hidden />
                  )}
                  <span className="uc-lib-grid__caption">{file.originalName}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {showVideos ? (
        <ul className="uc-lib-grid uc-lib-grid--videos">
          {split.videos.map((file) => {
            const url = resolveMediaUrl(file.fileUrl);
            const thumb = url ? extractYouTubeThumbnail(url) : null;
            return (
              <li key={file.id} className="uc-lib-grid__item">
                <button
                  type="button"
                  className="uc-lib-grid__card uc-lib-grid__card--video"
                  aria-label={t("user_library.play_video", { name: file.originalName })}
                  onClick={() =>
                    onOpenLightbox(visuals, visuals.indexOf(file), title)
                  }
                >
                  <span className="uc-lib-grid__media">
                    {thumb ? (
                      <img src={thumb} alt="" loading="lazy" className="uc-lib-grid__img" />
                    ) : (
                      <Film className="size-8" strokeWidth={1.5} />
                    )}
                    <span className="uc-lib-grid__play">
                      <Play className="size-5" strokeWidth={2} fill="currentColor" />
                    </span>
                  </span>
                  <span className="uc-lib-grid__caption">{file.originalName}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {showDocuments ? (
        <ul className="uc-lib-docs">
          {split.documents.map((file) => (
            <LibraryDocumentRow key={file.id} file={file} />
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function LibraryDocumentRow({ file }: { file: MediaFile }) {
  const { t, locale } = useI18n();
  const url = resolveMediaUrl(file.fileUrl);
  const sizeLabel = file.fileSize > 0 ? formatFileSize(file.fileSize, locale, t) : null;

  return (
    <li className="uc-lib-doc">
      <span className="uc-lib-doc__icon">
        <Paperclip className="size-4" strokeWidth={1.75} />
      </span>
      <div className="uc-lib-doc__body">
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="uc-lib-doc__name"
            aria-label={t("user_library.download_file", { name: file.originalName })}
          >
            <span className="truncate">{file.originalName}</span>
            <Download className="size-3.5 shrink-0" strokeWidth={1.75} />
          </a>
        ) : (
          <span className="uc-lib-doc__name">{file.originalName}</span>
        )}
        <p className="uc-lib-doc__meta">
          {file.fileType}
          {sizeLabel ? ` · ${sizeLabel}` : ""}
        </p>
      </div>
    </li>
  );
}
