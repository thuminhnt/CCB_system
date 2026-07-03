import { FileSpreadsheetIcon } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { Button } from "@/ui/button";
import { CATALOG_IMPORT_ENABLED } from "./importFeature";

type ImportExcelButtonProps = {
  onClick: () => void;
};

export function ImportExcelButton({ onClick }: ImportExcelButtonProps) {
  const { t } = useI18n();

  if (!CATALOG_IMPORT_ENABLED) {
    return null;
  }

  return (
    <Button type="button" variant="outline" onClick={onClick}>
      <FileSpreadsheetIcon data-icon="inline-start" />
      {t("admin.import.button")}
    </Button>
  );
}
