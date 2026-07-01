import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, PenLine, ShieldCheck, Sparkles, Users } from "lucide-react";
import { fetchCommunityPosts } from "@/features/public/news/communityPostsService";
import type { CommunityPost } from "@/features/public/news/communityPost.types";
import { PostComposer } from "@/features/public/news/components/PostComposer";
import { PostCard } from "@/features/public/news/components/PostCard";
import { ContentLoadingState } from "@/shared/ui";
import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { useInfiniteScroll } from "@/lib/useInfiniteScroll";

const PAGE_SIZE = 10;

function CommunityAside() {
  const { t } = useI18n();

  const guidelines = [
    t("public.news.posts_guideline_respect"),
    t("public.news.posts_guideline_memory"),
    t("public.news.posts_guideline_verify"),
  ];

  const explore = [
    { to: "/history", label: t("public.news.posts_explore_history"), icon: Sparkles },
    { to: "/veterans", label: t("public.news.posts_explore_veterans"), icon: Users },
    { to: "/events", label: t("public.news.posts_explore_events"), icon: CalendarDays },
  ];

  return (
    <aside className="uc-posts-aside" aria-label={t("public.news.posts_about_title")}>
      <section className="uc-posts-aside__card">
        <div className="uc-posts-aside__card-head">
          <span className="uc-posts-aside__icon" aria-hidden>
            <Users className="size-4" />
          </span>
          <h2 className="uc-posts-aside__title">{t("public.news.posts_about_title")}</h2>
        </div>
        <p className="uc-posts-aside__text">{t("public.news.posts_about_text")}</p>
      </section>

      <section className="uc-posts-aside__card">
        <div className="uc-posts-aside__card-head">
          <span className="uc-posts-aside__icon" aria-hidden>
            <ShieldCheck className="size-4" />
          </span>
          <h2 className="uc-posts-aside__title">{t("public.news.posts_guidelines_title")}</h2>
        </div>
        <ul className="uc-posts-aside__list">
          {guidelines.map((item) => (
            <li key={item} className="uc-posts-aside__list-item">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="uc-posts-aside__card">
        <div className="uc-posts-aside__card-head">
          <h2 className="uc-posts-aside__title">{t("public.news.posts_explore_title")}</h2>
        </div>
        <nav className="uc-posts-aside__links">
          {explore.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="uc-posts-aside__link">
              <Icon className="size-4 shrink-0" aria-hidden />
              <span>{label}</span>
              <ArrowRight className="uc-posts-aside__link-arrow size-3.5" aria-hidden />
            </Link>
          ))}
        </nav>
      </section>
    </aside>
  );
}

export function PostsFeedTab() {
  const { t } = useI18n();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadFeed = useCallback(async (pageNum: number, append: boolean) => {
    const result = await fetchCommunityPosts({ page: pageNum, pageSize: PAGE_SIZE });
    setPosts((prev) => (append ? [...prev, ...result.data] : result.data));
    setTotal(result.total);
    setPage(pageNum);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void loadFeed(1, false)
      .catch((e: unknown) => {
        if (!cancelled) {
          setPosts([]);
          appToast.error(formatApiError(e, t, "public.news.posts_load_failed"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadFeed, t]);

  const refresh = () => {
    void loadFeed(1, false).catch((e: unknown) => {
      appToast.error(formatApiError(e, t, "public.news.posts_load_failed"));
    });
  };

  const loadMore = useCallback(async () => {
    if (loadingMore || posts.length >= total) return;
    setLoadingMore(true);
    try {
      await loadFeed(page + 1, true);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.news.posts_load_failed"));
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, posts.length, total, loadFeed, page, t]);

  const hasMore = posts.length < total;

  const scrollSentinelRef = useInfiniteScroll({
    hasMore,
    loading: loading || loadingMore,
    onLoadMore: loadMore,
  });

  return (
    <div className="uc-posts-layout">
      <div className="uc-posts-feed">
        <PostComposer onPosted={refresh} />

        {loading ? (
          <ContentLoadingState variant="portal" />
        ) : posts.length === 0 ? (
          <div className="uc-posts-empty">
            <span className="uc-posts-empty__icon" aria-hidden>
              <PenLine className="size-6" />
            </span>
            <h3 className="uc-posts-empty__title">{t("public.news.posts_empty_title")}</h3>
            <p className="uc-posts-empty__hint">{t("public.news.posts_empty_hint")}</p>
          </div>
        ) : (
          <div className="uc-posts-feed__list">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onDeleted={(id) => {
                  setPosts((prev) => prev.filter((p) => p.id !== id));
                  setTotal((c) => Math.max(0, c - 1));
                }}
              />
            ))}
          </div>
        )}

        {hasMore && !loading ? (
          <div ref={scrollSentinelRef} className="uc-posts-feed__sentinel" aria-hidden>
            {loadingMore ? <Spinner className="size-5 text-muted-foreground" /> : null}
          </div>
        ) : null}
      </div>

      <CommunityAside />
    </div>
  );
}
