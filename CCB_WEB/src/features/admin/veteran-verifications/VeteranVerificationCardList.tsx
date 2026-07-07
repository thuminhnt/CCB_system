import type { VeteranVerificationRequest } from "@/features/veteran/verification/veteranVerification.types";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";

type VeteranVerificationCardListProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  data: VeteranVerificationRequest[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
  onView: (item: VeteranVerificationRequest) => void;
};

function verificationStatusLabel(
  t: VeteranVerificationCardListProps["t"],
  status: string
) {
  const key = `admin.veteran_verifications.status.${status}`;
  const label = t(key);
  return label === key ? status : label;
}

export function VeteranVerificationCardList({
  t,
  data,
  emptyTitle,
  emptyDescription,
  formatDate,
  onView,
}: VeteranVerificationCardListProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="grid gap-3">
      {data.map((item) => (
        <li key={item.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
          <div className="space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-base font-semibold text-foreground">{item.userFullName}</p>
              <Badge
                variant={item.status === "pending" ? "secondary" : "outline"}
                className="text-xs"
              >
                {verificationStatusLabel(t, item.status)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {t("veteran_verification.extracted_name")}
              </span>
              {": "}
              {item.extractedFullName}
            </p>
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {t("admin.veteran_verifications.submitted_at")}
              </span>
              {": "}
              {formatDate(item.submittedAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 border-t pt-3">
            <Button type="button" size="sm" variant="outline" onClick={() => onView(item)}>
              {t("common.view_detail")}
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
