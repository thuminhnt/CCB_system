import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/i18n/I18nProvider";
import { useTheme, type ThemeMode } from "@/theme/ThemeProvider";

const MODES: { value: ThemeMode; icon: typeof SunIcon; key: string }[] = [
  { value: "light", icon: SunIcon, key: "theme.light" },
  { value: "dark", icon: MoonIcon, key: "theme.dark" },
  { value: "system", icon: MonitorIcon, key: "theme.system" },
];

export function ThemeToggle() {
  const { mode, resolvedTheme, setMode } = useTheme();
  const { t } = useI18n();
  const Icon = resolvedTheme === "dark" ? MoonIcon : SunIcon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={t("theme.toggle")}>
          <Icon className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {MODES.map(({ value, icon: ItemIcon, key }) => (
          <DropdownMenuItem
            key={value}
            onClick={() => setMode(value)}
            className={value === mode ? "font-semibold" : undefined}
          >
            <ItemIcon className="size-4" />
            {t(key)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
