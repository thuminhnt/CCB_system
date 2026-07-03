import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Building2,
  Calendar,
  Copy,
  CreditCard,
  FileText,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchCommunityAppealBySlug } from "@/features/admin/community-appeals/communityAppealsService";
import type { CommunityAppeal } from "@/features/admin/community-appeals/communityAppeal.types";
import { communityAppealTypeLabel } from "@/features/admin/community-appeals/communityAppealsPage.utils";
import {
  pickGalleryImageUrls,
  pickHeroImageUrl,
  UserPortalDetailBody,
  UserPortalDetailEmpty,
  UserPortalDetailGallery,
  UserPortalDetailHero,
  UserPortalDetailHeroMetaItem,
  UserPortalDetailPanel,
  UserPortalDetailProse,
  UserPortalDetailRoot,
  UserPortalDetailSection,
} from "@/features/user/_shared/portal/UserPortalDetail";
import { fetchMediaFiles } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import { ContentLoadingState } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate, formatLocaleNumber } from "@/lib/formatLocaleDate";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { isRichHtml, sanitizeRichHtml, stripHtml } from "@/lib/richHtml";
import { appToast } from "@/lib/appToast";
import { CommunityAppealCommentsSection } from "@/features/public/community/CommunityAppealCommentsSection";
import "@/features/public/community/communityAppeals.css";
import { Button } from "@/ui/button";

function BankTransferPanel({
  appeal,
  t,
}: {
  appeal: CommunityAppeal;
  t: ReturnType<typeof useI18n>["t"];
}) {
  const hasBankInfo =
    appeal.bankName || appeal.bankAccount || appeal.transferNote || appeal.organizationName;

  if (!hasBankInfo) return null;

  const copyAccount = async () => {
    if (!appeal.bankAccount) return;
    try {
      await navigator.clipboard.writeText(appeal.bankAccount);
      appToast.success("public.community_appeals.copy_account_success");
    } catch {
      appToast.error("public.community_appeals.copy_account_failed");
    }
  };

  return (
    <UserPortalDetailPanel title={t("public.community_appeals.bank_panel_title")}>
      <dl className="uc-event-facts">
        {appeal.organizationName ? (
          <div className="uc-event-facts__item">
            <dt>
              <Building2 className="size-3.5" strokeWidth={1.75} />
              {t("community_appeals.fields.organization_name")}
            </dt>
            <dd>{appeal.organizationName}</dd>
          </div>
        ) : null}
        {appeal.bankName ? (
          <div className="uc-event-facts__item">
            <dt>
              <CreditCard className="size-3.5" strokeWidth={1.75} />
              {t("community_appeals.fields.bank_name")}
            </dt>
            <dd>{appeal.bankName}</dd>
          </div>
        ) : null}
        {appeal.bankAccount ? (
          <div className="uc-event-facts__item">
            <dt>
              <CreditCard className="size-3.5" strokeWidth={1.75} />
              {t("community_appeals.fields.bank_account")}
            </dt>
            <dd className="flex flex-wrap items-center gap-2">
              <span className="font-mono">{appeal.bankAccount}</span>
              <Button type="button" size="sm" variant="outline" onClick={() => void copyAccount()}>
                <Copy className="size-3.5" />
                {t("public.community_appeals.copy_account")}
              </Button>
            </dd>
          </div>
        ) : null}
        {appeal.transferNote ? (
          <div className="uc-event-facts__item">
            <dt>{t("community_appeals.fields.transfer_note")}</dt>
            <dd>{appeal.transferNote}</dd>
          </div>
        ) : null}
      </dl>
      <p className="mt-4 text-sm text-muted-foreground">
        {t("public.community_appeals.bank_disclaimer")}
      </p>
    </UserPortalDetailPanel>
  );
}

export function CommunityAppealDetailPage() {
  const { slug = "" } = useParams();
  const { t, locale } = useI18n();
  const [appeal, setAppeal] = useState<CommunityAppeal | null>(null);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, { duration: 0.85, stagger: 0.07 }, [loading, appeal?.id]);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    async function loadAppeal() {
      try {
        const data = await fetchCommunityAppealBySlug(slug);
        if (cancelled) return;
        if (data.status !== "published") {
          setNotFound(true);
          return;
        }
        setAppeal(data);
        const media = await fetchMediaFiles({
          entityType: "community_appeal",
          entityId: data.id,
        });
        if (!cancelled) setMediaFiles(media);
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadAppeal();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const heroUrl =
    pickHeroImageUrl(mediaFiles) ??
    (appeal?.imageUrl ? resolveMediaUrl(appeal.imageUrl) : null);
  const galleryUrls = pickGalleryImageUrls(mediaFiles);
  const typeLabel = appeal ? communityAppealTypeLabel(t, appeal.appealType) : "";
  const hasAside =
    Boolean(appeal?.contactPhone || appeal?.contactEmail || appeal?.deadline) ||
    Boolean(
      appeal?.bankName ||
        appeal?.bankAccount ||
        appeal?.transferNote ||
        appeal?.organizationName
    );

  return (
    <>
      <PageMeta
        title={appeal?.title ?? t("public.community_appeals.not_found_title")}
        description={appeal?.excerpt ?? undefined}
      />
      <UserPortalDetailRoot rootRef={rootRef}>
        {loading ? (
          <ContentLoadingState variant="detail" />
        ) : notFound || !appeal ? (
          <UserPortalDetailEmpty
            title={t("public.community_appeals.not_found_title")}
            backTo="/community"
            backLabel={t("public.community_appeals.back_to_list")}
          />
        ) : (
          <>
            <UserPortalDetailHero
              backTo="/community"
              backLabel={t("public.community_appeals.back_to_list")}
              eyebrow={typeLabel}
              title={appeal.title}
              lead={appeal.excerpt ?? stripHtml(appeal.content ?? "").slice(0, 220)}
              coverUrl={heroUrl}
              fallbackIcon={FileText}
              meta={
                <>
                  {appeal.organizationName ? (
                    <UserPortalDetailHeroMetaItem icon={Building2}>
                      {appeal.organizationName}
                    </UserPortalDetailHeroMetaItem>
                  ) : null}
                  {appeal.publishedAt ? (
                    <UserPortalDetailHeroMetaItem icon={Calendar}>
                      {formatLocaleDate(appeal.publishedAt, locale)}
                    </UserPortalDetailHeroMetaItem>
                  ) : null}
                  {appeal.authorName ? (
                    <UserPortalDetailHeroMetaItem icon={User}>
                      {appeal.authorName}
                    </UserPortalDetailHeroMetaItem>
                  ) : null}
                </>
              }
            />

            <UserPortalDetailBody
              main={
                <>
                  {appeal.content || galleryUrls.length > 0 ? (
                    <UserPortalDetailSection title="">
                      {appeal.content ? (
                        isRichHtml(appeal.content) ? (
                          <div
                            className="uc-detail-prose uc-detail-prose--rich"
                            dangerouslySetInnerHTML={{
                              __html: sanitizeRichHtml(appeal.content),
                            }}
                          />
                        ) : (
                          <UserPortalDetailProse>{appeal.content}</UserPortalDetailProse>
                        )
                      ) : null}
                      <UserPortalDetailGallery imageUrls={galleryUrls} />
                    </UserPortalDetailSection>
                  ) : null}
                  <CommunityAppealCommentsSection
                    appealId={appeal.id}
                    commentCount={appeal.commentCount ?? 0}
                  />
                </>
              }
              aside={
                hasAside ? (
                  <>
                    <BankTransferPanel appeal={appeal} t={t} />
                    {appeal.contactPhone || appeal.contactEmail || appeal.deadline ? (
                      <UserPortalDetailPanel
                        title={t("public.community_appeals.contact_panel_title")}
                      >
                        <dl className="uc-event-facts">
                          {appeal.deadline ? (
                            <div className="uc-event-facts__item">
                              <dt>
                                <Calendar className="size-3.5" strokeWidth={1.75} />
                                {t("community_appeals.fields.deadline")}
                              </dt>
                              <dd>{formatLocaleDate(appeal.deadline, locale)}</dd>
                            </div>
                          ) : null}
                          {appeal.contactPhone ? (
                            <div className="uc-event-facts__item">
                              <dt>
                                <Phone className="size-3.5" strokeWidth={1.75} />
                                {t("community_appeals.fields.contact_phone")}
                              </dt>
                              <dd>{appeal.contactPhone}</dd>
                            </div>
                          ) : null}
                          {appeal.contactEmail ? (
                            <div className="uc-event-facts__item">
                              <dt>
                                <Mail className="size-3.5" strokeWidth={1.75} />
                                {t("community_appeals.fields.contact_email")}
                              </dt>
                              <dd>{appeal.contactEmail}</dd>
                            </div>
                          ) : null}
                        </dl>
                      </UserPortalDetailPanel>
                    ) : null}
                    <p className="text-sm text-muted-foreground">
                      {t("public.community_appeals.views", {
                        count: formatLocaleNumber(appeal.viewCount, locale),
                      })}
                    </p>
                  </>
                ) : undefined
              }
            />
          </>
        )}
      </UserPortalDetailRoot>
    </>
  );
}
