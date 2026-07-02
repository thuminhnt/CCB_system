import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Award, BookOpen, Calendar, MapPin, Medal, Shield } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchHistoricalFiguresByVeteran } from "@/features/admin/historical-figures/historicalFiguresService";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import { fetchServiceHistoryByVeteran } from "@/features/admin/veterans/serviceHistoryService";
import { fetchVeteranById } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import type { ServiceHistory } from "@/features/admin/veterans/serviceHistory.types";
import {
  UserPortalDetailEmpty,
  UserPortalDetailRoot,
} from "@/features/user/_shared/portal/UserPortalDetail";
import { useReveal } from "@/shared/motion/useReveal";
import { ContentLoadingState } from "@/shared/ui";
import { ShareButton } from "@/shared/social/ShareButton";
import { BookmarkButton } from "@/shared/social/BookmarkButton";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { useI18n } from "@/i18n/I18nProvider";
import { VeteranDetailPortrait } from "@/features/public/veterans/VeteranDetailPortrait";
import { VeteranConnectButton } from "@/features/public/veterans/VeteranConnectButton";
import { VeteranMemoriesSection } from "@/features/public/veterans/VeteranMemoriesSection";
import "@/features/public/veterans/veteransPortal.css";

export function VeteranDetailPage() {
  const { id = "" } = useParams();
  const { t } = useI18n();
  const [veteran, setVeteran] = useState<Veteran | null>(null);
  const [history, setHistory] = useState<ServiceHistory[]>([]);
  const [figures, setFigures] = useState<HistoricalFigure[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [memoriesReady, setMemoriesReady] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, { duration: 0.85, stagger: 0.07 }, [
    loading,
    veteran?.id,
    history.length,
    figures.length,
    memoriesReady,
  ]);

  const handleMemoriesReady = useCallback(() => setMemoriesReady(true), []);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setMemoriesReady(false);

    async function loadVeteran() {
      try {
        const data = await fetchVeteranById(id);
        if (cancelled) return;
        setVeteran(data);
        const [svc, linkedFigures] = await Promise.all([
          fetchServiceHistoryByVeteran(data.id),
          fetchHistoricalFiguresByVeteran(data.id).catch(() => [] as HistoricalFigure[]),
        ]);
        if (!cancelled) {
          setHistory(svc);
          setFigures(linkedFigures);
        }
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadVeteran();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const yearLine =
    veteran && veteran.birthYear
      ? `${veteran.birthYear}${veteran.deathYear ? ` — ${veteran.deathYear}` : ""}`
      : null;
  const statusLabel =
    veteran?.status === "deceased"
      ? t("public.veterans.deceased_badge")
      : veteran
        ? t(`veterans.status.${veteran.status}`)
        : "";

  return (
    <>
      <PageMeta
        title={veteran?.fullName ?? t("public.veterans.not_found")}
        description={veteran?.achievements ?? veteran?.hometown ?? undefined}
        image={resolveMediaUrl(veteran?.avatarUrl) ?? undefined}
      />
      <UserPortalDetailRoot rootRef={rootRef}>
        {loading ? (
          <ContentLoadingState variant="detail" />
        ) : notFound || !veteran ? (
          <UserPortalDetailEmpty
            title={t("public.veterans.not_found")}
            backTo="/veterans"
            backLabel={t("public.veterans.back_list")}
          />
        ) : (
          <>
            <header className="uc-veteran-detail-chrome" data-reveal>
              <Link to="/veterans" className="uc-detail-back uc-detail-back--hero">
                <ArrowLeft className="size-3.5" strokeWidth={1.75} />
                {t("public.veterans.back_list")}
              </Link>
            </header>

            <section className="uc-veteran-profile" aria-label={veteran.fullName}>
              <div className="uc-veteran-masthead" data-reveal>
                <VeteranDetailPortrait
                  fullName={veteran.fullName}
                  avatarUrl={veteran.avatarUrl}
                  portraitAlt={t("public.veterans.portrait_alt", { name: veteran.fullName })}
                  statusBadge={
                    veteran.status === "deceased" ? t("public.veterans.deceased_badge") : undefined
                  }
                />

                <div className="uc-veteran-masthead__identity">
                  <h1 className="uc-veteran-masthead__title">{veteran.fullName}</h1>

                  <ul className="uc-veteran-masthead__meta">
                    {veteran.hometown ? (
                      <li>
                        <MapPin className="size-3.5" strokeWidth={1.75} />
                        {veteran.hometown}
                      </li>
                    ) : null}
                    {yearLine ? (
                      <li>
                        <Calendar className="size-3.5" strokeWidth={1.75} />
                        {yearLine}
                      </li>
                    ) : null}
                    <li>
                      <Shield className="size-3.5" strokeWidth={1.75} />
                      {statusLabel}
                    </li>
                  </ul>

                  {history.length > 0 ? (
                    <p className="uc-veteran-masthead__lead">
                      {history[0].unitName ?? t("public.veterans.unknown_unit")}
                      {history[0].periodName ? ` · ${history[0].periodName}` : ""}
                    </p>
                  ) : veteran.achievements?.trim() ? (
                    <p className="uc-veteran-masthead__lead uc-veteran-masthead__lead--clamp">
                      {veteran.achievements}
                    </p>
                  ) : null}

                  <div className="uc-veteran-masthead__actions">
                    <VeteranConnectButton
                      targetVeteranId={veteran.id}
                      targetName={veteran.fullName}
                    />
                    <ShareButton
                      title={veteran.fullName}
                      text={veteran.achievements ?? veteran.hometown ?? undefined}
                    />
                    <BookmarkButton
                      type="veteran"
                      id={veteran.id}
                      title={veteran.fullName}
                      path={`/veterans/${veteran.id}`}
                      meta={{
                        status: veteran.status,
                        ...(history[0]?.unitId ? { unitId: history[0].unitId } : {}),
                        ...(history[0]?.regionId ? { regionId: history[0].regionId } : {}),
                        ...(history[0]?.periodId ? { periodId: history[0].periodId } : {}),
                      }}
                    />
                  </div>
                </div>
              </div>

              <dl className="uc-veteran-profile__facts">
                {veteran.hometown ? (
                  <div className="uc-veteran-profile__fact">
                    <dt>
                      <MapPin className="size-3.5" strokeWidth={1.75} />
                      {t("public.veterans.hometown")}
                    </dt>
                    <dd>{veteran.hometown}</dd>
                  </div>
                ) : null}
                {yearLine ? (
                  <div className="uc-veteran-profile__fact">
                    <dt>
                      <Calendar className="size-3.5" strokeWidth={1.75} />
                      {t("public.veterans.years")}
                    </dt>
                    <dd>{yearLine}</dd>
                  </div>
                ) : null}
                <div className="uc-veteran-profile__fact">
                  <dt>
                    <Shield className="size-3.5" strokeWidth={1.75} />
                    {t("public.veterans.status")}
                  </dt>
                  <dd>{t(`veterans.status.${veteran.status}`)}</dd>
                </div>
                {history.length > 0 ? (
                  <div className="uc-veteran-profile__fact">
                    <dt>
                      <Award className="size-3.5" strokeWidth={1.75} />
                      {t("public.veterans.service_history")}
                    </dt>
                    <dd>
                      {history[0].unitName ?? t("public.veterans.unknown_unit")}
                    </dd>
                  </div>
                ) : null}
              </dl>

              <div className="uc-veteran-profile__grid">
                <div className="uc-veteran-profile__main">
                  {veteran.achievements?.trim() ? (
                    <section data-reveal>
                      <h2 className="uc-veteran-profile__section-title">
                        <Medal className="size-5" strokeWidth={1.75} />
                        {t("public.veterans.achievements")}
                      </h2>
                      <p className="uc-veteran-profile__prose">{veteran.achievements}</p>
                    </section>
                  ) : (
                    <p className="uc-veteran-profile__prose uc-veteran-profile__prose--empty" data-reveal>
                      {t("public.veterans.no_achievements")}
                    </p>
                  )}

                  {history.length > 0 ? (
                    <section className="uc-veteran-profile__block" data-reveal>
                      <h2 className="uc-veteran-profile__section-title">
                        <Award className="size-5" strokeWidth={1.75} />
                        {t("public.veterans.service_history")}
                      </h2>
                      <ul className="uc-veteran-timeline">
                        {history.map((row) => (
                          <li key={row.id} className="uc-veteran-timeline__item">
                            <p className="uc-veteran-timeline__title">
                              {row.unitName ?? t("public.veterans.unknown_unit")}
                            </p>
                            <p className="uc-veteran-timeline__meta">
                              {row.startYear}
                              {row.endYear ? ` — ${row.endYear}` : ""}
                              {row.regionName ? ` · ${row.regionName}` : ""}
                              {row.periodName ? ` · ${row.periodName}` : ""}
                            </p>
                            {row.roleTitle ? (
                              <p className="uc-veteran-timeline__note">{row.roleTitle}</p>
                            ) : null}
                            {row.note ? (
                              <p className="uc-veteran-timeline__note">{row.note}</p>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}

                  {figures.length > 0 ? (
                    <section className="uc-veteran-profile__block" data-reveal>
                      <h2 className="uc-veteran-profile__section-title">
                        <BookOpen className="size-5" strokeWidth={1.75} />
                        {t("public.veterans.historical_events")}
                      </h2>
                      <ul className="uc-veteran-figures">
                        {figures.map((figure) => (
                          <li key={figure.id} className="uc-veteran-figure">
                            {figure.eventSlug ? (
                              <Link
                                to={`/history/${figure.eventSlug}`}
                                className="uc-veteran-figure__link"
                              >
                                {figure.eventTitle ?? figure.name}
                              </Link>
                            ) : (
                              <p className="uc-veteran-figure__link">
                                {figure.eventTitle ?? figure.name}
                              </p>
                            )}
                            {figure.roleInEvent ? (
                              <p className="uc-veteran-figure__role">{figure.roleInEvent}</p>
                            ) : null}
                            {figure.biography ? (
                              <p className="uc-veteran-figure__bio">{figure.biography}</p>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}

                  <VeteranMemoriesSection
                    veteranId={veteran.id}
                    veteranName={veteran.fullName}
                    veteranUserId={veteran.userId}
                    onReady={handleMemoriesReady}
                  />
                </div>

                <aside className="uc-veteran-profile__aside" data-reveal>
                  <h2 className="uc-veteran-profile__aside-title">
                    {t("public.veterans.sidebar_meta")}
                  </h2>
                  {history.length > 0 ? (
                    <ul className="uc-veteran-aside-units">
                      {history.slice(0, 4).map((row) => (
                        <li key={row.id}>
                          <p className="uc-veteran-aside-units__name">
                            {row.unitName ?? t("public.veterans.unknown_unit")}
                          </p>
                          <p className="uc-veteran-aside-units__years">
                            {row.startYear}
                            {row.endYear ? ` — ${row.endYear}` : ""}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="uc-veteran-profile__aside-muted">
                      {t("public.veterans.no_service_aside")}
                    </p>
                  )}
                  <Link to="/veterans" className="uc-veteran-profile__aside-link">
                    {t("public.veterans.back_list")}
                  </Link>
                </aside>
              </div>
            </section>
          </>
        )}
      </UserPortalDetailRoot>
    </>
  );
}
