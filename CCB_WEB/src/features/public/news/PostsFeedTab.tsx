import { useCallback, useEffect, useState } from "react";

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



export function PostsFeedTab() {

  const { t } = useI18n();

  const [posts, setPosts] = useState<CommunityPost[]>([]);

  const [page, setPage] = useState(1);

  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);

  const [loadingMore, setLoadingMore] = useState(false);



  const loadFeed = useCallback(

    async (pageNum: number, append: boolean) => {

      const result = await fetchCommunityPosts({ page: pageNum, pageSize: PAGE_SIZE });

      setPosts((prev) => (append ? [...prev, ...result.data] : result.data));

      setTotal(result.total);

      setPage(pageNum);

    },

    []

  );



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

    <div className="uc-posts-feed">

      <PostComposer onPosted={refresh} />



      {loading ? (

        <ContentLoadingState variant="portal" />

      ) : posts.length === 0 ? (

        <div className="uc-portal-empty">{t("public.news.posts_empty")}</div>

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

          {loadingMore ? (

            <Spinner className="size-5 text-muted-foreground" />

          ) : null}

        </div>

      ) : null}

    </div>

  );

}

