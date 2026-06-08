import { CreateEditDialog } from "@/features/admin/_shared/crud";
import type { User } from "@/features/admin/users/user.types";
import { useI18n } from "@/i18n/I18nProvider";

type UserDetailDialogProps = {
  user: User | null;
  onClose: () => void;
  formatDate: (iso: string) => string;
};

export function UserDetailDialog({ user, onClose, formatDate }: UserDetailDialogProps) {
  const { t } = useI18n();

  return (
    <CreateEditDialog
      open={user != null}
      onOpenChange={(open) => !open && onClose()}
      mode="edit"
      title={t("users.detail_title")}
      description={user?.email ?? undefined}
      onSubmit={onClose}
      submitLabel={t("common.close")}
    >
      {user ? (
        <dl className="flex flex-col gap-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{t("users.fields.id")}</dt>
            <dd className="font-mono text-xs">{user.id}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{t("users.fields.full_name")}</dt>
            <dd>{user.fullName}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{t("users.fields.roles")}</dt>
            <dd>{user.roles.join(", ")}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{t("users.fields.status")}</dt>
            <dd>
              {user.isActive ? t("users.status.active") : t("users.status.inactive")}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{t("users.fields.created_at")}</dt>
            <dd>{formatDate(user.createdAt)}</dd>
          </div>
        </dl>
      ) : null}
    </CreateEditDialog>
  );
}
