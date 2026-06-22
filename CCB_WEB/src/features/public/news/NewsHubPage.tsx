import { Outlet, useLocation } from "react-router-dom";
import { useRef } from "react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { NewsTabSwitcher } from "@/features/public/news/NewsTabSwitcher";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/public/news/newsHub.css";

export function NewsHubPage() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const isPosts = pathname.startsWith("/news/posts");
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, {}, [pathname]);

  return (
    <>
      <PageMeta
        title={isPosts ? t("public.news.posts_title") : t("public.news.title")}
        description={
          isPosts ? t("public.news.posts_description") : t("public.news.description")
        }
      />
      <UserPortalPageShell
        rootRef={rootRef}
        eyebrow={t("public.news.eyebrow")}
        title={isPosts ? t("public.news.posts_title") : t("public.news.title")}
        description={
          isPosts ? t("public.news.posts_description") : t("public.news.description")
        }
      >
        <NewsTabSwitcher />
        <div className="uc-news-hub__outlet" data-reveal>
          <Outlet />
        </div>
      </UserPortalPageShell>
    </>
  );
}
