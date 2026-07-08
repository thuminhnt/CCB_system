import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { FormField } from "@/features/admin/_shared/crud";
import { changePassword } from "@/features/public/auth/authService";
import { validatePasswordStrength } from "@/features/public/auth/authValidation";
import {
  getAccessToken,
  getStoredUser,
  getStoredUserSnapshot,
  subscribeStoredUser,
  updateStoredUser,
  type StoredUser,
} from "@/lib/authStorage";
import { getDefaultHomePath } from "@/shared/auth/authRouting";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError, parseChangePasswordFieldErrors } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { hasFieldErrors } from "@/lib/crudForm";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import { Input } from "@/ui/input";
import { Spinner } from "@/ui/spinner";
import "./changePasswordDialog.css";

type FieldErrors = Partial<
  Record<"currentPassword" | "newPassword" | "confirmPassword", string>
>;

type ChangePasswordDialogContextValue = {
  open: () => void;
};

const ChangePasswordDialogContext =
  createContext<ChangePasswordDialogContextValue | null>(null);

export function useChangePasswordDialog(): ChangePasswordDialogContextValue {
  const ctx = useContext(ChangePasswordDialogContext);
  if (!ctx) {
    throw new Error("useChangePasswordDialog must be used within ChangePasswordDialogProvider");
  }
  return ctx;
}

function ChangePasswordForm({
  mustChange,
  onSuccess,
}: {
  mustChange: boolean;
  onSuccess: () => void;
}) {
  const { t } = useI18n();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const clearField = (field: keyof FieldErrors) => {
    setFieldErrors((errs) => {
      const next = { ...errs };
      delete next[field];
      return next;
    });
  };

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!mustChange && !currentPassword) {
      errs.currentPassword = t("validation.password_required");
    }
    if (!newPassword) {
      errs.newPassword = t("validation.password_required");
    } else {
      const strength = validatePasswordStrength(newPassword);
      if (!strength.minLength) errs.newPassword = t("validation.password_min_length");
      else if (!strength.hasCase) errs.newPassword = t("validation.password_case_required");
    }
    if (newPassword !== confirmPassword) {
      errs.confirmPassword = t("validation.password_confirm_mismatch");
    }
    return errs;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (hasFieldErrors(errs)) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      await changePassword({
        currentPassword: mustChange ? undefined : currentPassword,
        newPassword,
        confirmPassword,
      });
      updateStoredUser({ mustChangePassword: false });
      appToast.success(t("auth.password_changed"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onSuccess();
    } catch (err: unknown) {
      const apiFieldErrors = parseChangePasswordFieldErrors(err, t);
      if (hasFieldErrors(apiFieldErrors)) {
        setFieldErrors(apiFieldErrors as FieldErrors);
      } else {
        appToast.error(formatApiError(err, t, "auth.change_password_failed"));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {!mustChange && (
        <FormField
          label={t("auth.current_password")}
          htmlFor="change-password-current"
          error={fieldErrors.currentPassword}
        >
          <Input
            id="change-password-current"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            aria-invalid={!!fieldErrors.currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              clearField("currentPassword");
            }}
          />
        </FormField>
      )}

      <FormField
        label={t("auth.new_password")}
        htmlFor="change-password-new"
        error={fieldErrors.newPassword}
      >
        <Input
          id="change-password-new"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          aria-invalid={!!fieldErrors.newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            clearField("newPassword");
          }}
        />
      </FormField>

      <FormField
        label={t("auth.confirm_password")}
        htmlFor="change-password-confirm"
        error={fieldErrors.confirmPassword}
      >
        <Input
          id="change-password-confirm"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          aria-invalid={!!fieldErrors.confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            clearField("confirmPassword");
          }}
        />
      </FormField>

      <Button type="submit" disabled={loading} className="w-full">
        {loading && <Spinner data-icon="inline-start" />}
        {loading ? t("auth.saving") : t("auth.change_password_button")}
      </Button>
    </form>
  );
}

function ChangePasswordDialogModal({
  open,
  onOpenChange,
  mustChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mustChange: boolean;
}) {
  const { t } = useI18n();

  const handleOpenChange = (next: boolean) => {
    if (mustChange && !next) return;
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={!mustChange}
        overlayClassName="ccb-cpw-dialog__overlay"
        className={cn(
          "ccb-cpw-dialog__panel",
          "flex max-h-[90vh] flex-col gap-0 overflow-hidden border-0 bg-transparent p-6 shadow-none sm:max-w-md"
        )}
        onInteractOutside={(e) => {
          if (mustChange) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (mustChange) e.preventDefault();
        }}
      >
        <DialogHeader className="shrink-0">
          <DialogTitle>{t("auth.change_password_title")}</DialogTitle>
          <DialogDescription>
            {mustChange
              ? t("auth.change_password_required_hint")
              : t("auth.change_password_hint")}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto py-2 pr-1">
          <ChangePasswordForm
            key={open ? "open" : "closed"}
            mustChange={mustChange}
            onSuccess={() => onOpenChange(false)}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ChangePasswordDialogProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StoredUser | null>(() => getStoredUserSnapshot());
  const [open, setOpen] = useState(false);

  useEffect(() => {
    return subscribeStoredUser((next) => {
      setUser(next ? { ...next } : null);
    });
  }, []);

  const mustChange = Boolean(user?.mustChangePassword && getAccessToken());

  useEffect(() => {
    if (mustChange) {
      setOpen(true);
    }
  }, [mustChange]);

  const openDialog = useCallback(() => {
    if (getAccessToken()) setOpen(true);
  }, []);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (mustChange && !next) return;
      setOpen(next);
    },
    [mustChange]
  );

  return (
    <ChangePasswordDialogContext.Provider value={{ open: openDialog }}>
      {children}
      <ChangePasswordDialogModal
        open={open}
        onOpenChange={handleOpenChange}
        mustChange={mustChange}
      />
    </ChangePasswordDialogContext.Provider>
  );
}

/** Legacy `/change-password` URL — mở modal rồi về trang chủ theo role. */
export function ChangePasswordRouteRedirect() {
  const navigate = useNavigate();
  const { open } = useChangePasswordDialog();

  useEffect(() => {
    open();
    const roles = getStoredUser()?.roles ?? [];
    navigate(getDefaultHomePath(roles), { replace: true });
  }, [navigate, open]);

  return null;
}
