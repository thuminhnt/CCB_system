import { useCallback, useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/features/admin/_shared/crud/DataTable";
import { LoadingState } from "@/features/admin/_shared/crud/LoadingState";
import { PageHeader } from "@/features/admin/_shared/crud/PageHeader";
import { VeteranVerificationDetailDialog } from "@/features/admin/veteran-verifications/VeteranVerificationDetailDialog";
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
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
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

  const columns = useMemo<ColumnDef<VeteranVerificationRequest>[]>(
    () => [
      {
        accessorKey: "userFullName",
        header: t("users.fields.full_name"),
      },
      {
        accessorKey: "extractedFullName",
        header: t("veteran_verification.extracted_name"),
      },
      {
        id: "submittedAt",
        header: t("admin.veteran_verifications.submitted_at"),
        cell: ({ row }) => formatLocaleDateTimeShort(row.original.submittedAt, locale),
      },
      {
        id: "status",
        header: t("users.fields.status"),
        cell: ({ row }) => (
          <Badge variant={row.original.status === "pending" ? "secondary" : "outline"}>
            {statusLabel(row.original.status)}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Button type="button" size="sm" variant="outline" onClick={() => setSelected(row.original)}>
            {t("common.view")}
          </Button>
        ),
      },
    ],
    [locale, t]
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
            <DataTable
              columns={columns}
              data={items}
              emptyTitle={t("admin.veteran_verifications.empty_title")}
              emptyDescription={t("admin.veteran_verifications.empty_description")}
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
