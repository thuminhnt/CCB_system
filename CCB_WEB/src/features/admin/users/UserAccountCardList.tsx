import { useState } from "react";
import type { User } from "@/features/admin/users/user.types";
import {
  roleLabel,
  userHasVeteranRole,
} from "@/features/admin/users/usersPage.utils";
import { AdminCardCoverImage } from "@/features/admin/_shared/crud/AdminCardCoverImage";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";

type UserAccountCardListProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  data: User[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
  onView: (item: User) => void;
  onEdit: (item: User) => void;
  onVeteranProfile: (userId: string) => void;
  onServiceHistory: (item: User) => void;
  onToggleStatus: (item: User) => void;
};

function UserAccountCard({
  t,
  item,
  onView,
  onEdit,
  onVeteranProfile,
  onServiceHistory,
  onToggleStatus,
}: {
  t: UserAccountCardListProps["t"];
  item: User;
  onView: UserAccountCardListProps["onView"];
  onEdit: UserAccountCardListProps["onEdit"];
  onVeteranProfile: UserAccountCardListProps["onVeteranProfile"];
  onServiceHistory: UserAccountCardListProps["onServiceHistory"];
  onToggleStatus: UserAccountCardListProps["onToggleStatus"];
}) {
  const [showTechnical, setShowTechnical] = useState(false);
  const isVeteran = userHasVeteranRole(item);

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex gap-3">
        <AdminCardCoverImage
          url={item.avatarUrl}
          alt={item.fullName}
          className="size-16 rounded-full"
        />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base font-semibold leading-snug text-foreground">
              {item.fullName}
            </h3>
            <Badge variant={item.isActive ? "default" : "destructive"} className="text-xs">
              {item.isActive ? t("users.status.active") : t("users.status.inactive")}
            </Badge>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {item.roles.map((role) => (
              <Badge key={role} variant="outline" className="text-xs font-normal">
                {roleLabel(t, role)}
              </Badge>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground/80">{t("users.fields.email")}</span>
            {": "}
            {item.email ?? "—"}
          </p>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground/80">{t("users.fields.phone")}</span>
            {": "}
            {item.phone ?? "—"}
          </p>
        </div>
      </div>

      <div className="border-t pt-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs text-muted-foreground"
          onClick={() => setShowTechnical((value) => !value)}
        >
          {showTechnical ? t("common.hide_technical") : t("common.show_technical")}
        </Button>
        {showTechnical ? (
          <dl className="mt-1 space-y-1 rounded-lg bg-muted/40 p-3 text-xs">
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("users.fields.national_id")}
              </dt>
              <dd>{item.nationalId ?? "—"}</dd>
            </div>
          </dl>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 border-t pt-3">
        <Button type="button" size="sm" variant="outline" onClick={() => onView(item)}>
          {t("common.view")}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => onEdit(item)}>
          {t("common.edit")}
        </Button>
        {isVeteran ? (
          <>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onVeteranProfile(item.id)}
            >
              {t("users.actions.edit_veteran_profile")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onServiceHistory(item)}
            >
              {t("veterans.actions.service_history")}
            </Button>
          </>
        ) : null}
        <Button type="button" size="sm" variant="outline" onClick={() => onToggleStatus(item)}>
          {item.isActive ? t("users.actions.lock") : t("users.actions.activate")}
        </Button>
      </div>
    </li>
  );
}

export function UserAccountCardList({
  t,
  data,
  emptyTitle,
  emptyDescription,
  formatDate: _formatDate,
  onView,
  onEdit,
  onVeteranProfile,
  onServiceHistory,
  onToggleStatus,
}: UserAccountCardListProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="grid gap-3">
      {data.map((item) => (
        <UserAccountCard
          key={item.id}
          t={t}
          item={item}
          onView={onView}
          onEdit={onEdit}
          onVeteranProfile={onVeteranProfile}
          onServiceHistory={onServiceHistory}
          onToggleStatus={onToggleStatus}
        />
      ))}
    </ul>
  );
}
