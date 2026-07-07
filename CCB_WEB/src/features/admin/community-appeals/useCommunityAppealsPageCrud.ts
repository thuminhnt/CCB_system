import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import {
  createCommunityAppeal,
  deleteCommunityAppeal,
  publishCommunityAppeal,
  updateCommunityAppeal,
} from "@/features/admin/community-appeals/communityAppealsService";
import {
  emptyCommunityAppealForm,
  toCommunityAppealPayload,
  type CommunityAppealForm,
} from "@/features/admin/community-appeals/communityAppealsPage.constants";
import { validateCommunityAppealForm } from "@/features/admin/community-appeals/communityAppealsPageValidation";
import type { CommunityAppeal } from "@/features/admin/community-appeals/communityAppeal.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

function toDeadlineInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function useCommunityAppealsPageCrud(refresh: () => void | Promise<void>) {
  const { t } = useI18n();

  const crud = useAdminCrudForm<CommunityAppealForm, CommunityAppeal>({
    emptyForm: emptyCommunityAppealForm,
    validate: (form) => validateCommunityAppealForm(form, t),
    mapEntityToForm: (row) => ({
      title: row.title,
      content: row.content ?? "",
      excerpt: row.excerpt ?? "",
      imageUrl: row.imageUrl ?? "",
      appealType: row.appealType,
      organizationName: row.organizationName ?? "",
      bankName: row.bankName ?? "",
      bankAccount: row.bankAccount ?? "",
      bankImageUrl: row.bankImageUrl ?? "",
      transferNote: row.transferNote ?? "",
      contactPhone: row.contactPhone ?? "",
      contactEmail: row.contactEmail ?? "",
      deadline: toDeadlineInput(row.deadline),
    }),
    onCreate: async (form) => {
      await createCommunityAppeal(toCommunityAppealPayload(form));
    },
    onUpdate: async (id, form) => {
      await updateCommunityAppeal(id, toCommunityAppealPayload(form));
    },
    onDelete: async (id) => {
      await deleteCommunityAppeal(id);
    },
    toastKeys: {
      createSuccess: "community_appeals.create_success",
      saveSuccess: "community_appeals.save_success",
      deleteSuccess: "community_appeals.delete_success",
      createFailed: "community_appeals.create_failed",
      saveFailed: "community_appeals.save_failed",
      deleteFailed: "community_appeals.delete_failed",
    },
    refresh,
  });

  const handlePublish = async (row: CommunityAppeal) => {
    try {
      await publishCommunityAppeal(row.id);
      appToast.success("community_appeals.publish_success");
      await refresh();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "community_appeals.publish_failed"));
    }
  };

  const handleUnpublish = async (row: CommunityAppeal) => {
    try {
      await updateCommunityAppeal(row.id, {
        title: row.title,
        content: row.content ?? null,
        appealType: row.appealType,
        status: "draft",
      });
      appToast.success("community_appeals.unpublish_success");
      await refresh();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "community_appeals.unpublish_failed"));
    }
  };

  return { crud, handlePublish, handleUnpublish };
}
