import { useRef } from "react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { NewsPortalTab } from "@/features/public/news/NewsPortalTab";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/public/news/newsHub.css";

export function NewsHubPage() {
  const { t } = useI18n();
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef);

  return (
    <>
      <PageMeta title={t("public.news.title")} description={t("public.news.description")} />
      <UserPortalPageShell
        rootRef={rootRef}
        className="uc-portal--news"
        hideBand
        fullBleedBody
        title={t("public.news.title")}
        description={t("public.news.description")}
      >
        <div className="uc-news-hub__outlet" data-reveal>
          <NewsPortalTab />
        </div>
      </UserPortalPageShell>
    </>
  );
}
