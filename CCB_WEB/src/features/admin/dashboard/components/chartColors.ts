import type { ResolvedTheme } from "@/theme/applyThemeColors";
import colors from "@/theme/colors.json";

const TOKEN_BY_CLASS: Record<string, string> = {
  "bg-primary": "brandRed",
  "bg-success": "brandRedDark",
  "bg-destructive": "brandMaroon",
  "bg-secondary": "brandGold",
  "bg-muted": "brandBronze",
  "bg-accent": "brandGoldMuted",
  "chart-teal": "brandGold",
  "chart-gold": "brandGold",
  "chart-bronze": "brandBronze",
  "chart-red": "brandRed",
  "chart-maroon": "brandRedDark",
  "chart-crimson": "brandRedCrimson",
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
  const token = colorClass ? (TOKEN_BY_CLASS[colorClass] ?? "brandRed") : "brandRed";
  const value = palette[token as keyof ThemePalette];
  if (typeof value === "string") return value;
  return palette.brandRed;
}
