import { useRef } from "react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { PostsFeedTab } from "@/features/public/news/PostsFeedTab";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/public/news/newsHub.css";

export function PostsPage() {
  const { t } = useI18n();
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef);

  return (
    <>
      <PageMeta
        title={t("public.news.posts_title")}
        description={t("public.news.posts_description")}
      />
      <UserPortalPageShell
        rootRef={rootRef}
        className="uc-portal--news"
        hideBand
        fullBleedBody
        title={t("public.news.posts_title")}
        description={t("public.news.posts_description")}
      >
        <div className="uc-news-hub__outlet" data-reveal>
          <PostsFeedTab />
        </div>
      </UserPortalPageShell>
    </>
  );
}
