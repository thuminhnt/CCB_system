import { useRef } from "react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { PortalSearchFilters } from "@/features/public/search/PortalSearchFilters";
import { SearchResultsPanel } from "@/features/public/search/SearchResultsPanel";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/public/search/searchPage.css";

export function SearchPage() {
  const { t } = useI18n();
  const shellRef = useRef<HTMLDivElement>(null);

  // Animate header once on first visit — do not re-run when search params change.
  useReveal(shellRef, {}, []);

  return (
    <>
      <PageMeta title={t("public.search.title")} description={t("public.search.description")} />
      <UserPortalPageShell
        rootRef={shellRef}
        eyebrow={t("public.search.eyebrow")}
        title={t("public.search.title")}
        description={t("public.search.description")}
      >
        <section className="uc-portal__section">
          <PortalSearchFilters />
        </section>

        <SearchResultsPanel />
      </UserPortalPageShell>
    </>
  );
}
