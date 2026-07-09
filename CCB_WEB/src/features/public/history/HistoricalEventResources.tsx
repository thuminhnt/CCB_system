import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Download, Film, Paperclip, Play } from "lucide-react";
import type { MediaFile } from "@/shared/media/media.types";
import { splitEventMedia } from "@/features/user/library/libraryEventGrouping";
import { LibraryMediaLightbox } from "@/features/user/library/LibraryMediaLightbox";
import { SegmentToggle } from "@/shared/ui";
import { formatFileSize } from "@/lib/formatFileSize";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { useI18n } from "@/i18n/I18nProvider";

type ResourceTab = "images" | "videos" | "documents";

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
    } else if (parsed.hostname === "youtu.be" || parsed.hostname.endsWith(".youtu.be")) {
      videoId = parsed.pathname.replace(/^\//, "").split("/")[0] ?? null;
    }
    if (!videoId) return null;
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  } catch {
    return null;
  }
}

function pickDefaultTab(split: ReturnType<typeof splitEventMedia>): ResourceTab {
  if (split.images.length > 0) return "images";
  if (split.videos.length > 0) return "videos";
  return "documents";
}

type HistoricalEventResourcesProps = {
  media: MediaFile[];
  eventId: string;
  eventTitle: string;
};

export function HistoricalEventResources({
  media,
  eventId,
  eventTitle,
}: HistoricalEventResourcesProps) {
  const { t, locale } = useI18n();
  const split = useMemo(() => splitEventMedia(media), [media]);
  const visuals = useMemo(() => [...split.images, ...split.videos], [split.images, split.videos]);
  const [activeTab, setActiveTab] = useState<ResourceTab>(() => pickDefaultTab(split));
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const tabOptions = useMemo(() => {
    const options: { value: ResourceTab; label: string }[] = [];
    if (split.images.length > 0) {
      options.push({
        value: "images",
        label: `${t("public.history.resources_images")} (${split.images.length})`,
      });
    }
    if (split.videos.length > 0) {
      options.push({
        value: "videos",
        label: `${t("public.history.resources_videos")} (${split.videos.length})`,
      });
    }
    if (split.documents.length > 0) {
      options.push({
        value: "documents",
        label: `${t("public.history.resources_documents")} (${split.documents.length})`,
      });
    }
    return options;
  }, [split.documents.length, split.images.length, split.videos.length, t]);

  useEffect(() => {
    const available = tabOptions.map((option) => option.value);
    if (!available.includes(activeTab) && available[0]) {
      setActiveTab(available[0]);
    }
  }, [activeTab, tabOptions]);

  if (media.length === 0) return null;

  return (
    <section id="he-media" className="uc-he-media uc-he-section" data-reveal>
      <header className="uc-he-media__head">
        <div>
          <p className="uc-he-section__kicker">{t("public.history.resources_kicker")}</p>
          <h2 className="uc-he-section__title">{t("public.history.resources")}</h2>
        </div>
        <Link
          to={`/library?eventId=${encodeURIComponent(eventId)}`}
          className="uc-he-media__library-link"
        >
          {t("public.history.open_in_library")}
          <ArrowRight className="size-3.5" strokeWidth={1.75} />
        </Link>
      </header>

      {tabOptions.length > 1 ? (
        <SegmentToggle
          value={activeTab}
          onChange={setActiveTab}
          options={tabOptions}
          variant="chrome"
          ariaLabel={t("public.history.resources")}
          className="mb-4"
        />
      ) : null}

      {activeTab === "images" && split.images.length > 0 ? (
        <div className="uc-he-media__grid">
          {split.images.map((file) => {
            const url = resolveMediaUrl(file.fileUrl);
            return (
              <button
                key={file.id}
                type="button"
                className="uc-he-media__thumb"
                aria-label={file.originalName}
                onClick={() => setLightboxIndex(visuals.indexOf(file))}
              >
                {url ? <img src={url} alt="" loading="lazy" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {activeTab === "videos" && split.videos.length > 0 ? (
        <div className="uc-he-media__grid">
          {split.videos.map((file) => {
            const url = resolveMediaUrl(file.fileUrl);
            const thumb = url ? extractYouTubeThumbnail(url) : null;
            return (
              <button
                key={file.id}
                type="button"
                className="uc-he-media__thumb"
                aria-label={file.originalName}
                onClick={() => setLightboxIndex(visuals.indexOf(file))}
              >
                {thumb ? <img src={thumb} alt="" loading="lazy" /> : null}
                <span className="uc-he-media__play">
                  <Play className="size-4" strokeWidth={2} fill="currentColor" />
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {activeTab === "documents" && split.documents.length > 0 ? (
        <div className="uc-he-media__grid uc-he-media__grid--docs">
          {split.documents.map((file) => {
            const url = resolveMediaUrl(file.fileUrl);
            const sizeLabel =
              file.fileSize > 0 ? formatFileSize(file.fileSize, locale, t) : null;
            return url ? (
              <a
                key={file.id}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="uc-he-media__doc"
              >
                <Paperclip className="uc-he-media__doc-icon size-4" strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className="uc-he-media__doc-name">{file.originalName}</p>
                  <p className="uc-he-media__doc-meta">
                    {file.fileType}
                    {sizeLabel ? ` · ${sizeLabel}` : ""}
                  </p>
                </div>
                <Download className="size-3.5 shrink-0 opacity-60" strokeWidth={1.75} />
              </a>
            ) : (
              <div key={file.id} className="uc-he-media__doc">
                <Film className="uc-he-media__doc-icon size-4" strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className="uc-he-media__doc-name">{file.originalName}</p>
                  <p className="uc-he-media__doc-meta">{file.fileType}</p>
                </div>
              </div>
            );
          })}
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
