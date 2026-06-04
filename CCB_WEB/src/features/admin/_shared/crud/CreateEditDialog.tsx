import type { ReactNode } from "react";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import { useI18n } from "@/i18n/I18nProvider";

type CreateEditDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  title?: string;
  description?: string;
  children: ReactNode;
  onSubmit: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
};

export function CreateEditDialog({
  open,
  onOpenChange,
  mode,
  title,
  description,
  children,
  onSubmit,
  isSubmitting,
  submitLabel,
}: CreateEditDialogProps) {
  const { t } = useI18n();
  const defaultTitle = mode === "create" ? t("common.create") : t("common.edit");
  const defaultSubmit = mode === "create" ? t("common.create") : t("common.save");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title ?? defaultTitle}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">{children}</div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button onClick={onSubmit} disabled={isSubmitting}>
            {isSubmitting && <Spinner data-icon="inline-start" />}
            {isSubmitting ? t("common.loading") : (submitLabel ?? defaultSubmit)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
