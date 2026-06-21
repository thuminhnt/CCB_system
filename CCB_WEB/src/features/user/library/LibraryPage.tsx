import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ExternalLink, FileText, Film, ImageIcon, Paperclip } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchArticles } from "@/features/admin/articles/articlesService";
import type { Article } from "@/features/admin/articles/article.types";
import { fetchMediaFiles } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import type { MediaCategory } from "@/features/user/_shared/shell/userSidebar.types";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { ArticleLinkedEntities } from "@/features/public/news/ArticleLinkedEntities";
import { useHistoricalEventSlugs } from "@/shared/historical-events/useHistoricalEventSlugs";
import { EntityListCover } from "@/shared/media/EntityListCover";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { ContentLoadingState, SegmentToggle } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { formatFileSize } from "@/lib/formatFileSize";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import { resolveMediaUrl } from "@/lib/mediaUrl";

const LIBRARY_CATEGORIES: MediaCategory[] = [
  "articles",
  "images",
  "videos",
  "documents",
];

const MEDIA_TYPE_BY_CATEGORY: Record<
  Exclude<MediaCategory, "articles">,
  string[]
> = {
  images: ["image"],
  videos: ["video"],
  documents: ["document", "pdf", "file"],
};

const CATEGORY_ICONS = {
  articles: FileText,
  images: ImageIcon,
  videos: Film,
  documents: Paperclip,
} as const;

function isImageFile(file: MediaFile): boolean {
  return file.fileType.toLowerCase().includes("image");
}

function isVisualCategory(category: MediaCategory): boolean {
  return category === "images" || category === "videos";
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
  const { t, locale } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = (searchParams.get("category") as MediaCategory | null) ?? "articles";
  const [articles, setArticles] = useState<Article[]>([]);
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, {}, [loading, category, articles.length, media.length]);

  const categoryOptions = useMemo(
    () =>
      LIBRARY_CATEGORIES.map((item) => ({
        value: item,
        label: t(`user_library.categories.${item}`),
      })),
    [t]
  );

  const articleIds = useMemo(() => articles.map((article) => article.id), [articles]);
  const historicalEventIds = useMemo(
    () =>
      articles
        .map((article) => article.historicalEventId)
        .filter((id): id is string => Boolean(id)),
    [articles]
  );
  const articleCovers = useEntityCoverUrls("article", articleIds);
  const historicalSlugs = useHistoricalEventSlugs(historicalEventIds);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    async function loadLibrary() {
      try {
        if (category === "articles") {
          const page = await fetchArticles({ page: 1, pageSize: 50, status: "published" });
          if (!cancelled) setArticles(page.data);
        } else {
          const files = await fetchMediaFiles();
          if (cancelled) return;
          const allowed = MEDIA_TYPE_BY_CATEGORY[category] ?? [];
          setMedia(
            files.filter((f) =>
              allowed.some((type) => f.fileType.toLowerCase().includes(type))
            )
          );
        }
      } catch (e: unknown) {
        if (!cancelled) {
          setArticles([]);
          setMedia([]);
          appToast.error(formatApiError(e, t, "user_library.load_failed"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadLibrary();

    return () => {
      cancelled = true;
    };
  }, [category, t]);

  const setCategory = (next: MediaCategory) => {
    const params = new URLSearchParams(searchParams);
    if (next === "articles") params.delete("category");
    else params.set("category", next);
    setSearchParams(params);
  };

  return (
    <>
      <PageMeta title={t("user_library.title")} description={t("user_library.description")} />
      <UserPortalPageShell
        rootRef={rootRef}
        eyebrow={t("user_library.eyebrow")}
        title={t("user_library.title")}
        description={t("user_library.description")}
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
          {loading ? (
            <ContentLoadingState variant="portal" />
          ) : category === "articles" ? (
          articles.length === 0 ? (
            <div className="uc-portal-empty">{t("user_library.empty")}</div>
          ) : (
            <ul className="uc-portal-articles">
              {articles.map((article, index) => (
                <li key={article.id} className="uc-portal-article">
                  <div className="uc-portal-article__body">
                    <span className="uc-portal-article__index" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="uc-portal-article__copy">
                      <div className="uc-portal-article__meta">
                        {article.tags[0] ? (
                          <span className="uc-portal-article__tag">{article.tags[0]}</span>
                        ) : null}
                        {article.publishedAt ? (
                          <span className="uc-portal-article__date">
                            {formatLocaleDate(article.publishedAt, locale)}
                          </span>
                        ) : null}
                      </div>
                      <Link
                        to={`/news/${article.slug}`}
                        className="uc-portal-article__title"
                      >
                        {article.title}
                      </Link>
                      {article.authorName ? (
                        <p className="uc-portal-article__author">{article.authorName}</p>
                      ) : null}
                      {article.content ? (
                        <p className="uc-portal-article__excerpt">{article.content}</p>
                      ) : null}
                      <div className="uc-portal-article__links">
                        <ArticleLinkedEntities
                          article={article}
                          historicalEventSlug={
                            article.historicalEventId
                              ? historicalSlugs[article.historicalEventId]
                              : null
                          }
                          t={t}
                          className="space-y-1 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/news/${article.slug}`}
                    className="uc-portal-article__cover"
                    aria-label={t("user_library.open_article", { title: article.title })}
                  >
                    <EntityListCover
                      coverUrl={articleCovers[article.id]}
                      fallbackIcon={FileText}
                      className="uc-portal-split-cover"
                      imageClassName="uc-portal-split-cover"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )
        ) : media.length === 0 ? (
          <div className="uc-portal-empty">{t("user_library.empty")}</div>
        ) : isVisualCategory(category) ? (
          <ul className="uc-portal-bento">
            {media.map((file) => (
              <LibraryBentoItem key={file.id} file={file} category={category} />
            ))}
          </ul>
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
  category: Exclude<MediaCategory, "articles">;
}) {
  const { t, locale } = useI18n();
  const url = resolveMediaUrl(file.fileUrl);
  const Icon = CATEGORY_ICONS[category];
  const youtubeThumbnail =
    category === "videos" && url ? extractYouTubeThumbnail(url) : null;
  const sizeLabel =
    file.fileSize > 0 ? formatFileSize(file.fileSize, locale, t) : null;

  const openLabel =
    category === "documents"
      ? t("user_library.download_file", { name: file.originalName })
      : t("user_library.view_media", { name: file.originalName });

  return (
    <li className="uc-portal-bento__item">
      <a
        href={url ?? undefined}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={openLabel}
        className="uc-portal-bento__card"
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
        <div className="uc-portal-bento__body">
          <p className="uc-portal-bento__name">{file.originalName}</p>
          <p className="uc-portal-bento__meta">
            {file.fileType}
            {sizeLabel ? ` · ${sizeLabel}` : ""}
          </p>
        </div>
      </a>
    </li>
  );
}

function LibraryMediaRow({
  file,
  category,
}: {
  file: MediaFile;
  category: Exclude<MediaCategory, "articles">;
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
