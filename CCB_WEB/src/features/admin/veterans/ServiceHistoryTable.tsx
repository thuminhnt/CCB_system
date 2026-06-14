import { Button } from "@/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/table";
import { formatServiceHistoryYearRange } from "@/features/admin/veterans/serviceHistoryDialog.types";
import type { ServiceHistory } from "@/features/admin/veterans/serviceHistory.types";
import type { useServiceHistoryDialog } from "@/features/admin/veterans/useServiceHistoryDialog";
import { ContentLoadingState } from "@/shared/ui";

type ServiceHistoryTableProps = Pick<
  ReturnType<typeof useServiceHistoryDialog>,
  "t" | "items" | "loading" | "openEdit" | "setDeleteTarget"
>;

export function ServiceHistoryTable({
  t,
  items,
  loading,
  openEdit,
  setDeleteTarget,
}: ServiceHistoryTableProps) {
  if (loading) {
    return <ContentLoadingState variant="plain" layout="inline" spinnerClassName="size-4" />;
  }

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("service_history.empty")}</p>;
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("service_history.fields.period")}</TableHead>
            <TableHead>{t("service_history.fields.unit")}</TableHead>
            <TableHead>{t("service_history.fields.region")}</TableHead>
            <TableHead>{t("service_history.fields.years")}</TableHead>
            <TableHead>{t("service_history.fields.role")}</TableHead>
            <TableHead className="text-right">{t("common.more_actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row: ServiceHistory) => (
            <TableRow key={row.id}>
              <TableCell>{row.periodName ?? "—"}</TableCell>
              <TableCell>{row.unitName ?? "—"}</TableCell>
              <TableCell>{row.regionName ?? "—"}</TableCell>
              <TableCell>{formatServiceHistoryYearRange(row)}</TableCell>
              <TableCell className="max-w-[120px] truncate">{row.roleTitle ?? "—"}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(row)}>
                    {t("common.edit")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setDeleteTarget(row)}
                  >
                    {t("common.delete")}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
