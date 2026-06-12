import colors from "@/theme/colors.json";

export type ResolvedTheme = "light" | "dark";

type Palette = Record<string, string>;

/** camelCase → kebab-case for CSS variable names (incl. digits: userChrome0 → user-chrome-0) */
export function tokenToCssVar(token: string): string {
  return token
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-zA-Z])(\d)/g, "$1-$2")
    .toLowerCase();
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
