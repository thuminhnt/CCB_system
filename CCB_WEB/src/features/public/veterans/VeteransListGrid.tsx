import { VeteransGlassCard } from "@/features/public/veterans/VeteransGlassCard";
import type { useVeteransListPage } from "@/features/public/veterans/useVeteransListPage";
import { Spinner } from "@/ui/spinner";

type VeteransListGridProps = Pick<
  ReturnType<typeof useVeteransListPage>,
  | "t"
  | "items"
  | "loading"
  | "loadingMore"
  | "hasMore"
  | "totalCount"
  | "serviceSummaries"
  | "loadMore"
>;

export function VeteransListGrid({
  t,
  items,
  loading,
  loadingMore,
  hasMore,
  totalCount,
  serviceSummaries,
  loadMore,
}: VeteransListGridProps) {
  if (loading) {
    return (
      <ul className="uc-veteran-grid">
        {Array.from({ length: 8 }).map((_, i) => (
          <li key={i} className="uc-veteran-card uc-veteran-card--skeleton" aria-hidden="true" />
        ))}
      </ul>
    );
  }

  if (items.length === 0) {
    return <div className="uc-portal-empty">{t("public.veterans.empty")}</div>;
  }

  return (
    <>
      {totalCount !== null ? (
        <p className="uc-veteran-results-count">
          {t("public.veterans.results_count", { count: totalCount })}
        </p>
      ) : null}
      <ul className="uc-veteran-grid">
        {items.map((veteran) => (
          <li key={veteran.id}>
            <VeteransGlassCard
              veteran={veteran}
              serviceLines={serviceSummaries[veteran.id]}
              deceasedLabel={t("public.veterans.deceased_badge")}
            />
          </li>
        ))}
      </ul>
      {hasMore ? (
        <div className="uc-veteran-load-more">
          <button type="button" onClick={() => void loadMore()} disabled={loadingMore}>
            {loadingMore ? (
              <>
                <Spinner className="size-4" aria-hidden />
                {t("common.loading")}
              </>
            ) : (
              t("public.veterans.load_more")
            )}
          </button>
        </div>
      ) : null}
    </>
  );
}
