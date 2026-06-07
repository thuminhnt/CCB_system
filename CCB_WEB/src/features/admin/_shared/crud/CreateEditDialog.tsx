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
import { cn } from "@/lib/utils";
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
  /** Mặc định `sm:max-w-md` — form dài có thể truyền `sm:max-w-lg`. */
  contentClassName?: string;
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
  contentClassName,
}: CreateEditDialogProps) {
  const { t } = useI18n();
  const defaultTitle = mode === "create" ? t("common.create") : t("common.edit");
  const defaultSubmit = mode === "create" ? t("common.create") : t("common.save");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "flex max-h-[90vh] flex-col gap-0 overflow-hidden sm:max-w-md",
          contentClassName
        )}
      >
        <DialogHeader className="shrink-0">
          <DialogTitle>{title ?? defaultTitle}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto py-2 pr-1">
          {children}
        </div>
        <DialogFooter className="shrink-0 border-t pt-4">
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
