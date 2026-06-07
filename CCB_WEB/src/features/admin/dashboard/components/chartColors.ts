import type { ResolvedTheme } from "@/theme/applyThemeColors";
import colors from "@/theme/colors.json";

const TOKEN_BY_CLASS: Record<string, string> = {
  "bg-primary": "primary",
  "bg-success": "success",
  "bg-destructive": "destructive",
  "bg-secondary": "brandTeal",
  "bg-muted": "brandGold",
  "bg-accent": "brandBronze",
  "chart-teal": "brandTeal",
  "chart-gold": "brandGold",
  "chart-bronze": "brandBronze",
  "chart-red": "brandRed",
};

type ThemePalette = (typeof colors)["light"];

function getPalette(theme?: ResolvedTheme): ThemePalette {
  if (theme === "dark") return colors.dark;
  return colors.light;
}

export function resolveChartColor(
  colorClass: string | undefined,
  theme?: ResolvedTheme
): string {
  const palette = getPalette(theme);
  const token = colorClass ? (TOKEN_BY_CLASS[colorClass] ?? "primary") : "primary";
  const value = palette[token as keyof ThemePalette];
  if (typeof value === "string") return value;
  return palette.primary;
}
