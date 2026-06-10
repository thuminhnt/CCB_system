import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FileText, Film, ImageIcon, Paperclip } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchArticles } from "@/features/admin/articles/articlesService";
import type { Article } from "@/features/admin/articles/article.types";
import { fetchMediaFiles } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import type { MediaCategory } from "@/features/user/_shared/shell/userSidebar.types";
import { SegmentToggle } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import "@/features/public/_shared/publicPages.css";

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

export function LibraryPage() {
  const { t } = useI18n();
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

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const load =
      category === "articles"
        ? fetchArticles({ page: 1, pageSize: 50, status: "published" }).then(
            (page) => {
              if (!cancelled) setArticles(page.data);
            }
          )
        : fetchMediaFiles().then((files) => {
            if (cancelled) return;
            const allowed = MEDIA_TYPE_BY_CATEGORY[category] ?? [];
            setMedia(
              files.filter((f) =>
                allowed.some((type) => f.fileType.toLowerCase().includes(type))
              )
            );
          });

    void load
      .catch((e: unknown) => {
        if (!cancelled) {
          setArticles([]);
          setMedia([]);
          appToast.error(formatApiError(e, t, "user_library.load_failed"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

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
      <div className="public-page" ref={rootRef}>
        <div className="public-page__header" data-reveal>
          <p className="public-page__eyebrow">{t("user_library.eyebrow")}</p>
          <h1 className="public-page__title">{t("user_library.title")}</h1>
          <p className="public-page__desc">{t("user_library.description")}</p>
          <div className="mt-5 flex justify-center">
            <SegmentToggle
              value={category}
              onChange={setCategory}
              options={categoryOptions}
              ariaLabel={t("user_library.categories_label")}
            />
          </div>
        </div>

        <div className="public-page__body max-w-3xl">
          {loading ? (
            <p className="public-empty">{t("common.loading")}</p>
          ) : category === "articles" ? (
            articles.length === 0 ? (
              <p className="public-empty">{t("user_library.empty")}</p>
            ) : (
              <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
                {articles.map((article) => {
                  const Icon = CATEGORY_ICONS.articles;
                  return (
                    <li key={article.id} data-reveal>
                      <div className="flex gap-4 px-6 py-5">
                        <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-brand-red/10">
                          <Icon className="size-7 text-brand-red" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h2 className="font-display font-bold text-brand-red-dark">
                            {article.title}
                          </h2>
                          {article.content ? (
                            <p className="public-card__excerpt">{article.content}</p>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )
          ) : media.length === 0 ? (
            <p className="public-empty">{t("user_library.empty")}</p>
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {media.map((file) => {
                const Icon = CATEGORY_ICONS[category];
                return (
                  <li key={file.id} data-reveal>
                    <div className="flex items-center justify-between gap-4 px-6 py-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-red/10">
                          <Icon className="size-5 text-brand-red" />
                        </div>
                        <span className="truncate text-sm font-medium text-brand-red-dark">
                          {file.originalName}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs text-brand-brown/50">
                        {file.fileType}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
