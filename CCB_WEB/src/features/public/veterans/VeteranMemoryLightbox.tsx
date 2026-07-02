import { useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/I18nProvider";
import type { VeteranMemoryPhoto } from "@/features/public/veterans/veteranMemory.types";
import { VeteranMemoryPhotoFrame } from "@/features/public/veterans/VeteranMemoryPhotoFrame";
import "@/features/public/veterans/veteranMemoriesHighlight.css";
import "@/features/public/veterans/veteransPortal.css";

type VeteranMemoryLightboxProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  photos: VeteranMemoryPhoto[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  veteranName: string;
  albumTitle: string;
  editable?: boolean;
  editingReflection?: string;
  onEditingReflectionChange?: (value: string) => void;
  onSaveReflection?: () => void;
  savingReflection?: boolean;
  onDeletePhoto?: () => void;
};

export function VeteranMemoryLightbox({
  open,
  onOpenChange,
  photos,
  activeIndex,
  onActiveIndexChange,
  veteranName,
  albumTitle,
  editable = false,
  editingReflection = "",
  onEditingReflectionChange,
  onSaveReflection,
  savingReflection = false,
  onDeletePhoto,
}: VeteranMemoryLightboxProps) {
  const { t } = useI18n();
  const photo = photos[activeIndex];
  const src = photo ? resolveMediaUrl(photo.fileUrl) : null;
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < photos.length - 1;
  const hasMultiple = photos.length > 1;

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

  if (!photo || !src) return null;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="uc-memory-lightbox__overlay" />
        <DialogPrimitive.Content
          className="uc-memory-lightbox"
          aria-label={t("public.veterans.memories.lightbox_label", { title: albumTitle })}
        >
          <div className="uc-memory-lightbox__media">
            {hasMultiple ? (
              <div
                className="uc-memory-lightbox__progress"
                role="tablist"
                aria-label={t("public.veterans.memories.photo_counter", {
                  current: activeIndex + 1,
                  total: photos.length,
                })}
              >
                {photos.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={index === activeIndex}
                    aria-label={t("public.veterans.memories.photo_counter", {
                      current: index + 1,
                      total: photos.length,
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

            <VeteranMemoryPhotoFrame src={src} variant="lightbox" />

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

          <aside className="uc-memory-lightbox__panel">
            <header className="uc-memory-lightbox__panel-head">
              <div className="uc-memory-lightbox__panel-meta">
                <p className="uc-memory-lightbox__panel-name">{veteranName}</p>
                <p className="uc-memory-lightbox__panel-album">{albumTitle}</p>
                {hasMultiple ? (
                  <p className="uc-memory-lightbox__panel-count">
                    {t("public.veterans.memories.photo_counter", {
                      current: activeIndex + 1,
                      total: photos.length,
                    })}
                  </p>
                ) : null}
              </div>
              <DialogPrimitive.Close className="uc-memory-lightbox__close">
                <X className="size-5" strokeWidth={1.75} />
                <span className="sr-only">{t("common.close")}</span>
              </DialogPrimitive.Close>
            </header>

            <div className="uc-memory-lightbox__panel-body">
              {editable ? (
                <div className="uc-memory-lightbox__edit">
                  <label htmlFor="memory-reflection" className="uc-memory-lightbox__edit-label">
                    {t("public.veterans.memories.reflection_label")}
                  </label>
                  <textarea
                    id="memory-reflection"
                    rows={8}
                    className="uc-memory-lightbox__edit-input"
                    placeholder={t("public.veterans.memories.reflection_placeholder")}
                    value={editingReflection}
                    onChange={(e) => onEditingReflectionChange?.(e.target.value)}
                  />
                  <div className="uc-memory-lightbox__edit-actions">
                    {onDeletePhoto ? (
                      <button
                        type="button"
                        className="uc-memory-lightbox__delete"
                        onClick={onDeletePhoto}
                      >
                        {t("public.veterans.memories.delete_photo")}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="uc-memory-lightbox__save"
                      disabled={savingReflection}
                      onClick={onSaveReflection}
                    >
                      {savingReflection
                        ? t("common.loading")
                        : t("public.veterans.memories.save_reflection")}
                    </button>
                  </div>
                </div>
              ) : photo.reflection?.trim() ? (
                <p className="uc-memory-lightbox__reflection">{photo.reflection}</p>
              ) : (
                <p className="uc-memory-lightbox__reflection uc-memory-lightbox__reflection--empty">
                  {t("public.veterans.memories.no_reflection")}
                </p>
              )}
            </div>
          </aside>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
