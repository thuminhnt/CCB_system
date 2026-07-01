import { useI18n } from "@/i18n/I18nProvider";
import { VeteranSidebar } from "@/features/veteran/_shared/shell/VeteranSidebar";
import { Sheet, SheetContent, SheetTitle } from "@/ui/sheet";

type VeteranSidebarDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function VeteranSidebarDrawer({ open, onOpenChange }: VeteranSidebarDrawerProps) {
  const { t } = useI18n();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[288px] max-w-[288px] gap-0 border-none bg-transparent p-0 shadow-none [&>button]:text-brand-cream [&>button]:opacity-80 [&>button]:hover:opacity-100"
      >
        <SheetTitle className="sr-only">{t("veteran_app.title")}</SheetTitle>
        <VeteranSidebar onNavigate={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
}
