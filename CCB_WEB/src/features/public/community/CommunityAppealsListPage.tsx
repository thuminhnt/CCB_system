import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Building2, CreditCard, Megaphone, Phone } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchCommunityAppeals } from "@/features/admin/community-appeals/communityAppealsService";
import {
  COMMUNITY_APPEAL_TYPES,
  type CommunityAppeal,
  type CommunityAppealType,
} from "@/features/admin/community-appeals/communityAppeal.types";
import { communityAppealTypeLabel } from "@/features/admin/community-appeals/communityAppealsPage.utils";
import { CommunityAppealComposer } from "@/features/public/community/CommunityAppealComposer";
import { CommunityAppealFeedCard } from "@/features/public/community/CommunityAppealFeedCard";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { useEntityGalleryUrls } from "@/shared/media/useEntityGalleryUrls";
import { ContentLoadingState, SegmentToggle } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import "@/features/public/news/newsHub.css";
import "@/features/public/community/communityAppeals.css";

type AppealTypeFilter = CommunityAppealType | "all";

export function CommunityAppealsListPage() {
  const { t } = useI18n();
  const [items, setItems] = useState<CommunityAppeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<AppealTypeFilter>("all");
  const [reloadKey, setReloadKey] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, {}, [loading, typeFilter, items.length]);

  const typeOptions = useMemo(
    () => [
      { value: "all" as const, label: t("public.community_appeals.type_filter_all") },
      ...COMMUNITY_APPEAL_TYPES.map((type) => ({
        value: type,
        label: communityAppealTypeLabel(t, type),
      })),
    ],
    [t]
  );

  const appealIds = useMemo(() => items.map((item) => item.id), [items]);
  const covers = useEntityCoverUrls("community_appeal", appealIds);
  const galleries = useEntityGalleryUrls("community_appeal", appealIds);

  const loadAppeals = useCallback(async () => {
    setLoading(true);
    try {
      const page = await fetchCommunityAppeals({
        page: 1,
        pageSize: 30,
        status: "published",
        appealType: typeFilter === "all" ? undefined : typeFilter,
      });
      setItems(page.data);
    } catch (e: unknown) {
      setItems([]);
      appToast.error(formatApiError(e, t, "public.community_appeals.load_failed"));
    } finally {
      setLoading(false);
    }
  }, [typeFilter, t]);

  useEffect(() => {
    void loadAppeals();
  }, [loadAppeals, reloadKey]);

  const refresh = () => setReloadKey((key) => key + 1);

  return (
    <>
      <PageMeta
        title={t("public.community_appeals.title")}
        description={t("public.community_appeals.description")}
      />
      <UserPortalPageShell
        rootRef={rootRef}
        eyebrow={t("public.community_appeals.eyebrow")}
        title={t("public.community_appeals.title")}
        description={t("public.community_appeals.description")}
        centerBandActions
        actions={
          <SegmentToggle
            variant="chrome"
            value={typeFilter}
            onChange={setTypeFilter}
            options={typeOptions}
            ariaLabel={t("public.community_appeals.type_filter_label")}
          />
        }
      >
        <div className="uc-community-grid">
          <div className="uc-community-feed" data-reveal>
            <CommunityAppealComposer onPosted={refresh} />

            {loading ? (
              <ContentLoadingState variant="portal" />
            ) : items.length === 0 ? (
              <div className="uc-posts-empty">
                <span className="uc-posts-empty__icon" aria-hidden>
                  <Megaphone className="size-6" />
                </span>
                <h3 className="uc-posts-empty__title">{t("public.community_appeals.empty_title")}</h3>
                <p className="uc-posts-empty__hint">{t("public.community_appeals.empty")}</p>
              </div>
            ) : (
              <div className="uc-posts-feed__list">
                {items.map((appeal) => {
                  const gallery = galleries[appeal.id] ?? [];
                  const fallbackCover = appeal.imageUrl
                    ? resolveMediaUrl(appeal.imageUrl)
                    : covers[appeal.id];
                  const imageUrls =
                    gallery.length > 0
                      ? gallery
                      : fallbackCover
                        ? [fallbackCover]
                        : [];

                  return (
                    <CommunityAppealFeedCard
                      key={appeal.id}
                      appeal={appeal}
                      imageUrls={imageUrls}
                    />
                  );
                })}
              </div>
            )}
          </div>

          <aside className="uc-community-aside">
            <div className="uc-community-aside-card">
              <h3 className="uc-community-aside-card__title">
                <Building2 className="inline-block size-4 mr-1.5 -mt-0.5 text-[var(--uc-canvas-red)]" />
                {t("public.community_appeals.about_title")}
              </h3>
              <p className="uc-community-aside-card__desc">
                {t("public.community_appeals.about_desc")}
              </p>
            </div>

            <div className="uc-community-aside-card">
              <h3 className="uc-community-aside-card__title">
                <CreditCard className="inline-block size-4 mr-1.5 -mt-0.5 text-[var(--uc-canvas-red)]" />
                {t("public.community_appeals.guideline_title")}
              </h3>
              <p className="uc-community-aside-card__desc">
                {t("public.community_appeals.bank_disclaimer")}
              </p>
            </div>

            <div className="uc-community-aside-card">
              <h3 className="uc-community-aside-card__title">
                <Phone className="inline-block size-4 mr-1.5 -mt-0.5 text-[var(--uc-canvas-red)]" />
                {t("public.community_appeals.contact_title")}
              </h3>
              <dl className="uc-community-aside-card__list">
                <div className="uc-community-aside-card__item">
                  <dt>{t("public.community_appeals.contact_phone")}</dt>
                  <dd>024 3825 3789</dd>
                </div>
                <div className="uc-community-aside-card__item">
                  <dt>{t("public.community_appeals.contact_email")}</dt>
                  <dd>lienhe@hoiccb.vn</dd>
                </div>
                <div className="uc-community-aside-card__item">
                  <dt>{t("public.community_appeals.contact_address")}</dt>
                  <dd>34 Lý Nam Đế, Hoàn Kiếm, Hà Nội</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </UserPortalPageShell>
    </>
  );
}
