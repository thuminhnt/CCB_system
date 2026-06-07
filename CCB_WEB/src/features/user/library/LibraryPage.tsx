import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchArticles } from "@/features/admin/articles/articlesService";
import type { Article } from "@/features/admin/articles/article.types";
import { fetchMediaFiles } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import type { MediaCategory } from "@/features/user/_shared/shell/userSidebar.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

const MEDIA_TYPE_BY_CATEGORY: Record<
  Exclude<MediaCategory, "articles">,
  string[]
> = {
  images: ["image"],
  videos: ["video"],
  documents: ["document", "pdf", "file"],
};

export function LibraryPage() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const category = (searchParams.get("category") as MediaCategory | null) ?? "articles";
  const [articles, setArticles] = useState<Article[]>([]);
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);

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

  const categoryLabel = t(`user_library.categories.${category}`);

  return (
    <div className="min-h-[calc(100svh-7rem)] bg-muted/30 p-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-[family-name:var(--font-playfair,'Playfair_Display',serif)] text-2xl font-semibold tracking-tight text-brand-brown">
          {t("user_library.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("user_library.showing_category", { category: categoryLabel })}
        </p>
        {loading ? (
          <p className="mt-6 text-sm text-muted-foreground">{t("common.loading")}</p>
        ) : category === "articles" ? (
          articles.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">{t("user_library.empty")}</p>
          ) : (
            <ul className="mt-6 space-y-3">
              {articles.map((article) => (
                <li key={article.id} className="rounded-lg border bg-background p-4">
                  <h2 className="font-medium">{article.title}</h2>
                  {article.content ? (
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                      {article.content}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )
        ) : media.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">{t("user_library.empty")}</p>
        ) : (
          <ul className="mt-6 space-y-2">
            {media.map((file) => (
              <li
                key={file.id}
                className="flex items-center justify-between rounded border bg-background px-3 py-2 text-sm"
              >
                <span>{file.originalName}</span>
                <span className="text-xs text-muted-foreground">{file.fileType}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
