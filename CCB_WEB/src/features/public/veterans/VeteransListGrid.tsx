import { Link } from "react-router-dom";
import { VeteransListCardAvatar } from "@/features/public/veterans/VeteransListCardAvatar";
import type { useVeteransListPage } from "@/features/public/veterans/useVeteransListPage";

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
      <ul className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <li key={i} className="public-card h-24 animate-pulse bg-brand-red/5" />
        ))}
      </ul>
    );
  }

  if (items.length === 0) {
    return <p className="public-empty">{t("public.veterans.empty")}</p>;
  }

  return (
    <>
      {totalCount !== null ? (
        <p className="mb-3 text-xs text-brand-brown/50">
          {t("public.veterans.results_count", { count: totalCount })}
        </p>
      ) : null}
      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map((v) => (
          <li key={v.id}>
            <Link to={`/veterans/${v.id}`} className="public-card flex h-full gap-3">
              <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-red/10 text-brand-red">
                <VeteransListCardAvatar veteran={v} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-1">
                  <p className="public-card__title">{v.fullName}</p>
                  {v.status === "deceased" ? (
                    <span className="mt-0.5 shrink-0 rounded-full bg-brand-brown/10 px-2 py-0.5 text-[10px] text-brand-brown/60">
                      {t("public.veterans.deceased_badge")}
                    </span>
                  ) : null}
                </div>
                {v.hometown ? <p className="public-card__meta">{v.hometown}</p> : null}
                {v.birthYear ? (
                  <p className="mt-1 text-xs text-brand-brown/60">
                    {v.birthYear}
                    {v.deathYear ? ` — ${v.deathYear}` : ""}
                  </p>
                ) : null}
                {serviceSummaries[v.id]?.length ? (
                  <ul className="mt-1.5 space-y-0.5 text-xs text-brand-brown/65">
                    {serviceSummaries[v.id].map((line) => (
                      <li key={line.id}>
                        {line.label ? <span>{line.label}</span> : null}
                        {line.label && line.years ? <span> · </span> : null}
                        {line.years ? <span>{line.years}</span> : null}
                      </li>
                    ))}
                  </ul>
                ) : v.achievements ? (
                  <p className="mt-1.5 line-clamp-2 text-xs text-brand-brown/70">{v.achievements}</p>
                ) : null}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {hasMore ? (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => void loadMore()}
            disabled={loadingMore}
            className="rounded-lg border border-brand-red/30 px-6 py-2 text-sm font-medium text-brand-red hover:bg-brand-red/5 disabled:opacity-50"
          >
            {loadingMore ? t("common.loading") : t("public.veterans.load_more")}
          </button>
        </div>
      ) : null}
    </>
  );
}
