import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PublicLayout } from "@/features/public/_shared/PublicLayout";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchVeteranById } from "@/features/admin/veterans/veteransService";
import { fetchServiceHistoryByVeteran } from "@/features/admin/veterans/serviceHistoryService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import type { ServiceHistory } from "@/features/admin/veterans/serviceHistory.types";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/public/_shared/publicPages.css";

export function VeteranDetailPage() {
  const { id = "" } = useParams();
  const { t } = useI18n();
  const [veteran, setVeteran] = useState<Veteran | null>(null);
  const [history, setHistory] = useState<ServiceHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    void fetchVeteranById(id)
      .then(async (data) => {
        if (cancelled) return;
        setVeteran(data);
        const svc = await fetchServiceHistoryByVeteran(data.id);
        if (!cancelled) setHistory(svc);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <PublicLayout>
      <PageMeta
        title={veteran?.fullName ?? t("public.veterans.not_found")}
        description={veteran?.achievements ?? veteran?.hometown ?? undefined}
      />
      <div className="public-page">
        {loading ? (
          <p className="public-empty">{t("common.loading")}</p>
        ) : notFound || !veteran ? (
          <div className="public-page__header">
            <h1 className="public-page__title">{t("public.veterans.not_found")}</h1>
            <Link to="/veterans" className="mt-4 inline-block text-brand-red hover:underline">
              {t("public.veterans.back_list")}
            </Link>
          </div>
        ) : (
          <div className="public-page__body max-w-3xl space-y-6">
            <header className="public-card">
              <h1 className="font-display text-3xl font-bold text-brand-red-dark">
                {veteran.fullName}
              </h1>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                {veteran.hometown ? (
                  <div>
                    <dt className="text-brand-brown/60">{t("public.veterans.hometown")}</dt>
                    <dd className="font-medium text-brand-red-dark">{veteran.hometown}</dd>
                  </div>
                ) : null}
                {veteran.birthYear ? (
                  <div>
                    <dt className="text-brand-brown/60">{t("public.veterans.years")}</dt>
                    <dd className="font-medium text-brand-red-dark">
                      {veteran.birthYear}
                      {veteran.deathYear ? ` — ${veteran.deathYear}` : ""}
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-brand-brown/60">{t("public.veterans.status")}</dt>
                  <dd className="font-medium text-brand-red-dark">
                    {t(`veterans.status.${veteran.status}`)}
                  </dd>
                </div>
              </dl>
              {veteran.achievements ? (
                <div className="mt-6 border-t border-brand-red/10 pt-6">
                  <h2 className="font-display text-lg font-bold text-brand-red-dark">
                    {t("public.veterans.achievements")}
                  </h2>
                  <p className="public-prose mt-2 whitespace-pre-wrap">{veteran.achievements}</p>
                </div>
              ) : null}
            </header>

            {history.length > 0 ? (
              <section>
                <h2 className="font-display text-xl font-bold text-brand-red-dark">
                  {t("public.veterans.service_history")}
                </h2>
                <ul className="mt-4 space-y-3">
                  {history.map((row) => (
                    <li key={row.id} className="public-card">
                      <p className="public-card__title">
                        {row.unitName ?? t("public.veterans.unknown_unit")}
                      </p>
                      <p className="public-card__meta">
                        {row.startYear}
                        {row.endYear ? ` — ${row.endYear}` : ""}
                        {row.regionName ? ` · ${row.regionName}` : ""}
                        {row.periodName ? ` · ${row.periodName}` : ""}
                      </p>
                      {row.roleTitle ? (
                        <p className="mt-1 text-sm text-brand-brown/75">{row.roleTitle}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
