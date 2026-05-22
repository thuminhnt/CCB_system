import colors from "@/theme/colors.json";

export type ResolvedTheme = "light" | "dark";

type Palette = Record<string, string>;

/** camelCase → kebab-case for CSS variable names */
export function tokenToCssVar(token: string): string {
  return token.replace(/([A-Z])/g, "-$1").toLowerCase();
}

export function applyThemeColors(theme: ResolvedTheme, root: HTMLElement = document.documentElement) {
  const palette = colors[theme] as Palette;
  for (const [token, value] of Object.entries(palette)) {
    root.style.setProperty(`--${tokenToCssVar(token)}`, value);
  }
  root.style.setProperty("--radius", colors.radius);
}

/** Giá trị màu theo theme (đọc từ JSON, dùng khi cần trong JS — chart, canvas…) */
export function getThemePalette(theme: ResolvedTheme): Palette {
  return colors[theme] as Palette;
}

export { colors as themeColors };
