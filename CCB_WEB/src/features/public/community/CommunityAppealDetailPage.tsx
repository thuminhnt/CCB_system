import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Building2,
  Calendar,
  Copy,
  CreditCard,
  Eye,
  FileText,
  Mail,
  Pencil,
  Phone,
  User,
} from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchCommunityAppealBySlug, recordCommunityAppealView } from "@/features/admin/community-appeals/communityAppealsService";
import type { CommunityAppeal } from "@/features/admin/community-appeals/communityAppeal.types";
import { communityAppealTypeLabel } from "@/features/admin/community-appeals/communityAppealsPage.utils";
import { recordViewOnce, viewSessionKey } from "@/shared/analytics/recordViewOnce";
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
import { isRichHtml, sanitizeRichHtml } from "@/lib/richHtml";
import { appToast } from "@/lib/appToast";
import { CommunityAppealCommentsSection } from "@/features/public/community/CommunityAppealCommentsSection";
import { CommunityAppealAdminMediaEditor } from "@/features/public/community/CommunityAppealAdminMediaEditor";
import { CommunityAppealBankEditDialog } from "@/features/public/community/CommunityAppealBankEditDialog";
import {
  filterPostMediaFiles,
  resolvePostCoverUrl,
} from "@/features/public/community/communityAppealMedia.utils";
import "@/features/public/community/communityAppeals.css";
import { Button } from "@/ui/button";
import { useIsAdmin } from "@/lib/useIsAdmin";

function BankTransferPanel({
  appeal,
  t,
  isAdmin,
  onAppealChange,
}: {
  appeal: CommunityAppeal;
  t: ReturnType<typeof useI18n>["t"];
  isAdmin: boolean;
  onAppealChange: (appeal: CommunityAppeal) => void;
}) {
  const [bankEditOpen, setBankEditOpen] = useState(false);
  const hasBankInfo =
    appeal.bankName ||
    appeal.bankAccount ||
    appeal.bankImageUrl ||
    appeal.transferNote;

  if (!hasBankInfo && !isAdmin) return null;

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
    <>
      <UserPortalDetailPanel
        title={t("public.community_appeals.bank_panel_title")}
        action={
          isAdmin ? (
            <button
              type="button"
              className="uc-bank-transfer__edit"
              aria-label={t("public.community_appeals.bank_edit_title")}
              onClick={() => setBankEditOpen(true)}
            >
              <Pencil className="size-3.5" />
            </button>
          ) : undefined
        }
      >
        {appeal.bankImageUrl ? (
          <div className="uc-bank-transfer__image">
            <img
              src={resolveMediaUrl(appeal.bankImageUrl) ?? undefined}
              alt={t("community_appeals.fields.bank_qr")}
            />
          </div>
        ) : null}
        <dl className="uc-event-facts">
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
          {appeal.bankName ? (
            <div className="uc-event-facts__item">
              <dt>
                <Building2 className="size-3.5" strokeWidth={1.75} />
                {t("community_appeals.fields.bank_name")}
              </dt>
              <dd>{appeal.bankName}</dd>
            </div>
          ) : null}
          {appeal.transferNote ? (
            <div className="uc-event-facts__item">
              <dt>
                <User className="size-3.5" strokeWidth={1.75} />
                {t("community_appeals.fields.bank_account_holder")}
              </dt>
              <dd>{appeal.transferNote}</dd>
            </div>
          ) : null}
        </dl>
      </UserPortalDetailPanel>
      <CommunityAppealBankEditDialog
        appeal={appeal}
        open={bankEditOpen}
        onOpenChange={setBankEditOpen}
        onSaved={onAppealChange}
      />
    </>
  );
}

export function CommunityAppealDetailPage() {
  const { slug = "" } = useParams();
  const { t, locale } = useI18n();
  const isAdmin = useIsAdmin();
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

        void recordViewOnce(viewSessionKey("community-appeal", slug), () =>
          recordCommunityAppealView(slug)
        ).then((viewCount) => {
          if (!cancelled && viewCount != null) {
            setAppeal((prev) => (prev ? { ...prev, viewCount } : prev));
          }
        });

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

  const postMediaFiles = filterPostMediaFiles(mediaFiles, appeal?.bankImageUrl);
  const heroUrl =
    resolvePostCoverUrl(appeal?.imageUrl, appeal?.bankImageUrl) ??
    pickHeroImageUrl(postMediaFiles);
  const galleryUrls = pickGalleryImageUrls(postMediaFiles);
  const typeLabel = appeal ? communityAppealTypeLabel(t, appeal.appealType) : "";
  const hasAside =
    Boolean(appeal?.contactPhone || appeal?.contactEmail || appeal?.deadline) ||
    Boolean(
      appeal?.bankName ||
        appeal?.bankAccount ||
        appeal?.bankImageUrl ||
        appeal?.transferNote
    ) ||
    isAdmin;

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
                  {appeal.content || galleryUrls.length > 0 || isAdmin ? (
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
                      {isAdmin ? (
                        <CommunityAppealAdminMediaEditor
                          appeal={appeal}
                          mediaFiles={postMediaFiles}
                          onMediaChange={setMediaFiles}
                          onAppealChange={setAppeal}
                        />
                      ) : (
                        <UserPortalDetailGallery imageUrls={galleryUrls} />
                      )}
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
                    <BankTransferPanel
                      appeal={appeal}
                      t={t}
                      isAdmin={isAdmin}
                      onAppealChange={setAppeal}
                    />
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
                    <p className="uc-community-appeal-detail__views">
                      <Eye className="size-3.5" aria-hidden />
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
