import { type FormEvent } from "react";
import { Link } from "react-router-dom";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { ContentLoadingState } from "@/shared/ui";
import { resolveMediaUrl } from "@/lib/mediaUrl";

type VeteransMapProvinceListProps = {
  provinceName: string;
  veterans: Veteran[];
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  onSearchSubmit: (e: FormEvent) => void;
  onPageChange: (page: number) => void;
  labels: {
    title: string;
    battlefield: string;
    empty: string;
    loading: string;
    close: string;
    searchPlaceholder: string;
    search: string;
    previous: string;
    next: string;
    pageInfo: string;
  };
  onClose: () => void;
};

function buildInitials(fullName: string): string {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function VeteransMapProvinceList({
  provinceName,
  veterans,
  total,
  page,
  totalPages,
  loading,
  searchInput,
  onSearchInputChange,
  onSearchSubmit,
  onPageChange,
  labels,
  onClose,
}: VeteransMapProvinceListProps) {
  return (
    <section className="uc-veteran-map-province-list" aria-live="polite">
      <div className="uc-veteran-map-province-list__header">
        <h2 className="uc-veteran-map-province-list__title">
          {labels.title.replace("{province}", provinceName)}
        </h2>
        <button type="button" className="uc-veteran-map-province-list__close" onClick={onClose}>
          {labels.close}
        </button>
      </div>

      <form className="uc-veteran-map-province-list__search" onSubmit={onSearchSubmit}>
        <input
          type="search"
          value={searchInput}
          onChange={(e) => onSearchInputChange(e.target.value)}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchPlaceholder}
        />
        <button type="submit">{labels.search}</button>
      </form>

      {loading ? (
        <ContentLoadingState
          variant="plain"
          layout="inline"
          className="uc-veteran-map-province-list__status"
          label={labels.loading}
          spinnerClassName="size-4"
        />
      ) : veterans.length === 0 ? (
        <p className="uc-veteran-map-province-list__status">{labels.empty}</p>
      ) : (
        <ul className="uc-veteran-map-province-list__items">
          {veterans.map((veteran) => {
            const avatarUrl = resolveMediaUrl(veteran.avatarUrl);
            const battlefield = veteran.serviceSummary?.regionsLabel;

            return (
              <li key={veteran.id}>
                <Link to={`/veterans/${veteran.id}`} className="uc-veteran-map-province-list__item">
                  <span className="uc-veteran-map-province-list__avatar" aria-hidden="true">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="" loading="lazy" />
                    ) : (
                      <span className="uc-veteran-map-province-list__avatar-fallback">
                        {buildInitials(veteran.fullName)}
                      </span>
                    )}
                  </span>
                  <span className="uc-veteran-map-province-list__body">
                    <span className="uc-veteran-map-province-list__name">{veteran.fullName}</span>
                    {battlefield ? (
                      <span className="uc-veteran-map-province-list__meta">
                        {labels.battlefield}: {battlefield}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {total > 0 ? (
        <div className="uc-veteran-map-province-list__pagination">
          <span className="uc-veteran-map-province-list__page-info">
            {labels.pageInfo
              .replace("{page}", String(page))
              .replace("{totalPages}", String(Math.max(totalPages, 1)))
              .replace("{total}", String(total))}
          </span>
          <div className="uc-veteran-map-province-list__page-actions">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => onPageChange(page - 1)}
            >
              {labels.previous}
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => onPageChange(page + 1)}
            >
              {labels.next}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
