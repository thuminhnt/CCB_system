import { LanguagesIcon } from "lucide-react";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { LOCALES, useI18n, type Locale } from "@/i18n/I18nProvider";

type LanguageSwitcherProps = {
  triggerClassName?: string;
  showLabel?: boolean;
};

export function LanguageSwitcher({
  triggerClassName,
  showLabel = false,
}: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={t("language.label")}
          className={triggerClassName ?? "gap-2"}
        >
          <LanguagesIcon className="size-4" />
          <span className={showLabel ? "inline" : "hidden sm:inline"}>
            {t(`language.${locale}`)}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {LOCALES.map((l: Locale) => (
          <DropdownMenuItem
            key={l}
            onClick={() => setLocale(l)}
            className={l === locale ? "font-semibold" : undefined}
          >
            {t(`language.${l}`)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
