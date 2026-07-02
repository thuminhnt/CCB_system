import { Camera, User as UserIcon } from "lucide-react";
import { FormField } from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import { Spinner } from "@/ui/spinner";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import type { Role } from "@/features/admin/users/rolesService";
import type { CreateUserForm } from "@/features/admin/users/usersPage.constants";
import { roleLabel } from "@/features/admin/users/usersPage.utils";
import type { UserFormValues } from "@/features/admin/users/user.types";
import { useI18n } from "@/i18n/I18nProvider";
import { resolveMediaUrl } from "@/lib/mediaUrl";

type CrudForm<T extends Record<string, unknown>> = {
  form: T;
  fieldErrors: Partial<Record<keyof T & string, string>>;
  patchForm: (patch: Partial<T>) => void;
};

type UserCreateFormProps = {
  idPrefix: string;
  crud: CrudForm<CreateUserForm>;
  roleOptions: Role[];
};

export function UserCreateForm({ idPrefix, crud, roleOptions }: UserCreateFormProps) {
  const { t } = useI18n();

  return (
    <>
      <FormField
        label={t("users.fields.full_name")}
        htmlFor={`${idPrefix}-fullName`}
        error={crud.fieldErrors.fullName}
      >
        <Input
          id={`${idPrefix}-fullName`}
          aria-invalid={!!crud.fieldErrors.fullName}
          value={crud.form.fullName}
          onChange={(e) => crud.patchForm({ fullName: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("users.fields.email")}
        htmlFor={`${idPrefix}-email`}
        error={crud.fieldErrors.email}
      >
        <Input
          id={`${idPrefix}-email`}
          type="email"
          aria-invalid={!!crud.fieldErrors.email}
          value={crud.form.email}
          onChange={(e) => crud.patchForm({ email: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("users.fields.roles")}
        htmlFor={`${idPrefix}-role`}
        error={crud.fieldErrors.role}
      >
        <Select
          value={crud.form.role}
          onValueChange={(role) => crud.patchForm({ role })}
          disabled={roleOptions.length === 0}
        >
          <SelectTrigger
            id={`${idPrefix}-role`}
            aria-invalid={!!crud.fieldErrors.role}
          >
            <SelectValue placeholder={t("users.fields.role_select")} />
          </SelectTrigger>
          <SelectContent>
            {roleOptions.map((role) => (
              <SelectItem key={role.id} value={role.name}>
                {roleLabel(t, role.name)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("users.fields.password")}
        htmlFor={`${idPrefix}-password`}
        error={crud.fieldErrors.password}
      >
        <Input
          id={`${idPrefix}-password`}
          type="password"
          autoComplete="new-password"
          aria-invalid={!!crud.fieldErrors.password}
          value={crud.form.password}
          onChange={(e) => crud.patchForm({ password: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("users.fields.confirm_password")}
        htmlFor={`${idPrefix}-confirm`}
        error={crud.fieldErrors.confirmPassword}
      >
        <Input
          id={`${idPrefix}-confirm`}
          type="password"
          autoComplete="new-password"
          aria-invalid={!!crud.fieldErrors.confirmPassword}
          value={crud.form.confirmPassword}
          onChange={(e) => crud.patchForm({ confirmPassword: e.target.value })}
        />
      </FormField>
    </>
  );
}

type UserEditFormProps = {
  crud: CrudForm<UserFormValues>;
  roleOptions: Role[];
  avatarUploading: boolean;
  onAvatarUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export function UserEditForm({
  crud,
  roleOptions,
  avatarUploading,
  onAvatarUpload,
}: UserEditFormProps) {
  const { t } = useI18n();
  const avatarSrc = resolveMediaUrl(crud.form.avatarUrl);

  return (
    <>
      <div className="mb-2 flex flex-col items-center gap-4">
        <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-secondary">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt=""
              className="aspect-square h-full w-full object-cover"
            />
          ) : (
            <UserIcon className="size-10 text-muted-foreground" />
          )}
          {avatarUploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/50">
              <Spinner className="size-4" />
            </div>
          )}
        </div>
        <div className="relative">
          <Input
            type="file"
            accept="image/*"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            onChange={onAvatarUpload}
            disabled={avatarUploading}
          />
          <Badge
            variant="outline"
            className="pointer-events-none gap-2 px-3 py-1 text-sm font-normal"
          >
            <Camera className="size-4" />
            {t("profile.change_avatar")}
          </Badge>
        </div>
      </div>
      <FormField
        label={t("users.fields.full_name")}
        htmlFor="edit-fullName"
        error={crud.fieldErrors.fullName}
      >
        <Input
          id="edit-fullName"
          aria-invalid={!!crud.fieldErrors.fullName}
          value={crud.form.fullName}
          onChange={(e) => crud.patchForm({ fullName: e.target.value })}
        />
      </FormField>
      <FormField label={t("users.fields.email")} htmlFor="edit-email">
        <Input id="edit-email" type="email" value={crud.form.email} disabled />
      </FormField>
      <FormField
        label={t("users.fields.roles")}
        htmlFor="edit-role"
        error={crud.fieldErrors.role}
      >
        <Select
          value={crud.form.role}
          onValueChange={(role) => crud.patchForm({ role })}
          disabled={roleOptions.length === 0}
        >
          <SelectTrigger id="edit-role" aria-invalid={!!crud.fieldErrors.role}>
            <SelectValue placeholder={t("users.fields.role_select")} />
          </SelectTrigger>
          <SelectContent>
            {roleOptions.map((role) => (
              <SelectItem key={role.id} value={role.name}>
                {roleLabel(t, role.name)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField label={t("users.fields.status")} htmlFor="edit-status">
        <Select
          value={crud.form.isActive ? "active" : "inactive"}
          onValueChange={(value) =>
            crud.patchForm({ isActive: value === "active" })
          }
        >
          <SelectTrigger id="edit-status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">{t("users.status.active")}</SelectItem>
            <SelectItem value="inactive">{t("users.status.inactive")}</SelectItem>
          </SelectContent>
        </Select>
      </FormField>
    </>
  );
}
