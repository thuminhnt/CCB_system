import type { VeteranImportResult } from "@/features/admin/users/user.types";
import { importStatusLabel } from "@/features/admin/users/veteranImportDialog.utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/table";

type VeteranImportResultTableProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  result: VeteranImportResult;
};

export function VeteranImportResultTable({ t, result }: VeteranImportResultTableProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {t("users.import.result_summary", {
          success: result.successCount,
          failed: result.failedCount,
          skipped: result.skippedCount,
        })}
      </p>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("users.fields.full_name")}</TableHead>
              <TableHead>{t("auth.national_id")}</TableHead>
              <TableHead>{t("users.import.status_column")}</TableHead>
              <TableHead>{t("users.import.reason_column")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.rows.map((row) => (
              <TableRow key={`${row.rowNumber}-${row.nationalId ?? row.fullName}`}>
                <TableCell>{row.fullName}</TableCell>
                <TableCell>{row.nationalId ?? "—"}</TableCell>
                <TableCell>{importStatusLabel(t, row.status)}</TableCell>
                <TableCell className="text-muted-foreground">
                  {row.messageKey ? t(row.messageKey) : row.errorCode ?? "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
