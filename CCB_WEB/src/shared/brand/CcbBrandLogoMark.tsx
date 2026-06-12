import { useState } from "react";
import { CcbBrandLogo, CCB_BRAND_LOGO_SRC } from "@/shared/brand/CcbBrandLogo";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/ui/dialog";
import "./ccbBrandLogo.css";

type CcbBrandLogoMarkProps = {
  className?: string;
};

export function CcbBrandLogoMark({ className }: CcbBrandLogoMarkProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={cn("ccb-brand-logo-mark", className)}
        onClick={() => setOpen(true)}
        aria-label={t("brand.logo_view")}
      >
        <CcbBrandLogo />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-w-md gap-0 border-none bg-transparent p-3 shadow-none sm:max-w-lg"
        >
          <DialogTitle className="sr-only">{t("brand.logo_view")}</DialogTitle>
          <img
            src={CCB_BRAND_LOGO_SRC}
            alt=""
            className="ccb-brand-logo-mark__preview"
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
