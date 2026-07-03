import { useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/I18nProvider";
import type { MediaFile } from "@/shared/media/media.types";
import { classifyMediaFile } from "@/features/user/library/libraryEventGrouping";
import "@/features/public/veterans/veteranMemoriesHighlight.css";
import "@/features/public/veterans/veteransPortal.css";

type LibraryMediaLightboxProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: MediaFile[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  eventTitle: string;
};

function toYouTubeEmbed(url: string): string | null {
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
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
}

export function LibraryMediaLightbox({
  open,
  onOpenChange,
  items,
  activeIndex,
  onActiveIndexChange,
  eventTitle,
}: LibraryMediaLightboxProps) {
  const { t } = useI18n();
  const item = items[activeIndex];
  const src = item ? resolveMediaUrl(item.fileUrl) : null;
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < items.length - 1;
  const hasMultiple = items.length > 1;

  const goPrev = useCallback(() => {
    if (hasPrev) onActiveIndexChange(activeIndex - 1);
  }, [activeIndex, hasPrev, onActiveIndexChange]);

  const goNext = useCallback(() => {
    if (hasNext) onActiveIndexChange(activeIndex + 1);
  }, [activeIndex, hasNext, onActiveIndexChange]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, goPrev, goNext]);

  if (!item || !src) return null;

  const isVideo = classifyMediaFile(item) === "videos";
  const youtubeEmbed = isVideo ? toYouTubeEmbed(src) : null;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="uc-memory-lightbox__overlay" />
        <DialogPrimitive.Content
          className="uc-memory-lightbox uc-library-lightbox"
          aria-label={eventTitle}
        >
          <div className="uc-memory-lightbox__media uc-library-lightbox__media">
            {hasMultiple ? (
              <div
                className="uc-memory-lightbox__progress"
                role="tablist"
                aria-label={t("public.veterans.memories.photo_counter", {
                  current: activeIndex + 1,
                  total: items.length,
                })}
              >
                {items.map((entry, index) => (
                  <button
                    key={entry.id}
                    type="button"
                    role="tab"
                    aria-selected={index === activeIndex}
                    aria-label={t("public.veterans.memories.photo_counter", {
                      current: index + 1,
                      total: items.length,
                    })}
                    className={cn(
                      "uc-memory-lightbox__progress-segment",
                      index < activeIndex && "is-past",
                      index === activeIndex && "is-current",
                      index > activeIndex && "is-future"
                    )}
                    onClick={() => onActiveIndexChange(index)}
                  />
                ))}
              </div>
            ) : null}

            <div className="uc-library-lightbox__stage">
              {isVideo ? (
                youtubeEmbed ? (
                  <iframe
                    className="uc-library-lightbox__frame"
                    src={youtubeEmbed}
                    title={item.originalName}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    className="uc-library-lightbox__video"
                    src={src}
                    controls
                    autoPlay
                    playsInline
                  />
                )
              ) : (
                <img
                  className="uc-library-lightbox__image"
                  src={src}
                  alt={item.originalName}
                />
              )}
            </div>

            {hasMultiple ? (
              <>
                <button
                  type="button"
                  className={cn(
                    "uc-memory-lightbox__nav uc-memory-lightbox__nav--prev",
                    !hasPrev && "uc-memory-lightbox__nav--hidden"
                  )}
                  onClick={goPrev}
                  disabled={!hasPrev}
                  aria-label={t("public.veterans.memories.prev_photo")}
                >
                  <ChevronLeft className="size-6" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  className={cn(
                    "uc-memory-lightbox__nav uc-memory-lightbox__nav--next",
                    !hasNext && "uc-memory-lightbox__nav--hidden"
                  )}
                  onClick={goNext}
                  disabled={!hasNext}
                  aria-label={t("public.veterans.memories.next_photo")}
                >
                  <ChevronRight className="size-6" strokeWidth={1.75} />
                </button>
              </>
            ) : null}
          </div>

          <footer className="uc-library-lightbox__bar">
            <div className="uc-library-lightbox__meta">
              <p className="uc-library-lightbox__event">{eventTitle}</p>
              <p className="uc-library-lightbox__name">{item.originalName}</p>
              {hasMultiple ? (
                <p className="uc-library-lightbox__count">
                  {t("public.veterans.memories.photo_counter", {
                    current: activeIndex + 1,
                    total: items.length,
                  })}
                </p>
              ) : null}
            </div>
            <DialogPrimitive.Close className="uc-memory-lightbox__close">
              <X className="size-5" strokeWidth={1.75} />
              <span className="sr-only">{t("common.close")}</span>
            </DialogPrimitive.Close>
          </footer>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
