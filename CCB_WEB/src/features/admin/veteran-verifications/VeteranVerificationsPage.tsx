import { useCallback, useEffect, useState } from "react";
import { VeteranVerificationCardList } from "@/features/admin/veteran-verifications/VeteranVerificationCardList";
import { VeteranVerificationDetailDialog } from "@/features/admin/veteran-verifications/VeteranVerificationDetailDialog";
import { LoadingState } from "@/features/admin/_shared/crud/LoadingState";
import { PageHeader } from "@/features/admin/_shared/crud/PageHeader";
import {
  approveVeteranVerification,
  fetchVeteranVerificationRequests,
  rejectVeteranVerification,
} from "@/features/veteran/verification/veteranVerificationService";
import type { VeteranVerificationRequest } from "@/features/veteran/verification/veteranVerification.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDateTimeShort } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { Card, CardContent } from "@/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";

export function VeteranVerificationsPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<VeteranVerificationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [selected, setSelected] = useState<VeteranVerificationRequest | null>(null);
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchVeteranVerificationRequests(
        statusFilter === "all" ? undefined : statusFilter
      );
      setItems(data);
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "admin.veteran_verifications.load_failed"));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleApprove = async (id: string) => {
    setActing(true);
    try {
      await approveVeteranVerification(id);
      appToast.success(t("admin.veteran_verifications.approve_success"));
      setSelected(null);
      await load();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "admin.veteran_verifications.action_failed"));
    } finally {
      setActing(false);
    }
  };

  const handleReject = async (id: string, reason?: string) => {
    setActing(true);
    try {
      await rejectVeteranVerification(id, reason);
      appToast.success(t("admin.veteran_verifications.reject_success"));
      setSelected(null);
      await load();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "admin.veteran_verifications.action_failed"));
    } finally {
      setActing(false);
    }
  };

  const statusLabel = (status: string) => {
    const key = `admin.veteran_verifications.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const formatDate = useCallback(
    (iso: string) => formatLocaleDateTimeShort(iso, locale),
    [locale]
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("admin.veteran_verifications.page_title")}
        description={t("admin.veteran_verifications.page_description")}
      />

      <Card>
        <CardContent className="flex flex-col gap-4 pt-6">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm text-muted-foreground" htmlFor="verification-status-filter">
              {t("users.fields.status")}
            </label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger id="verification-status-filter" className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">{statusLabel("pending")}</SelectItem>
                <SelectItem value="approved">{statusLabel("approved")}</SelectItem>
                <SelectItem value="rejected">{statusLabel("rejected")}</SelectItem>
                <SelectItem value="all">{t("common.all")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <LoadingState columns={5} />
          ) : (
            <VeteranVerificationCardList
              t={t}
              data={items}
              emptyTitle={t("admin.veteran_verifications.empty_title")}
              emptyDescription={t("admin.veteran_verifications.empty_description")}
              formatDate={formatDate}
              onView={setSelected}
            />
          )}
        </CardContent>
      </Card>

      <VeteranVerificationDetailDialog
        open={!!selected}
        request={selected}
        acting={acting}
        onOpenChange={(open) => !open && setSelected(null)}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
}
