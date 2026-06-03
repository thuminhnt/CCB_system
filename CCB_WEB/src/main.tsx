import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { I18nProvider } from "./i18n/I18nProvider";
import { applyThemeColors } from "./theme/applyThemeColors";
import { ThemeProvider } from "./theme/ThemeProvider";
import { AppToaster } from "./components/ui/sonner";
import "./index.css";
import "leaflet/dist/leaflet.css";

function initialResolvedTheme(): "light" | "dark" {
  const stored = localStorage.getItem("ccb.theme");
  if (stored === "dark") return "dark";
  if (stored === "light") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

applyThemeColors(initialResolvedTheme());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <I18nProvider>
        <BrowserRouter>
          <App />
          <AppToaster />
        </BrowserRouter>
      </I18nProvider>
    </ThemeProvider>
  </StrictMode>
);
