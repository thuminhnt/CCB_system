import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { I18nProvider } from "@/i18n/I18nProvider";
import { applyThemeColors } from "./theme/applyThemeColors";
import { ThemeProvider } from "./theme/ThemeProvider";
import { AppToaster } from "@/ui/sonner";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./styles/index.css";
import "@/shared/ui/scrollbar.css";
import "@/shared/ui/loadingStates.css";
import "@/shared/ui/portalEventPager.css";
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

function dismissBootSplash() {
  const el = document.getElementById("ccb-boot-splash");
  if (!el) return;

  const started = Number(document.documentElement.dataset.bootStarted || Date.now());
  const minMs = 1000;
  const wait = Math.max(0, minMs - (Date.now() - started));

  window.setTimeout(() => {
    const pctEl = document.getElementById("ccb-boot-pct");
    if (pctEl) pctEl.textContent = "100%";
    el.classList.add("is-done");
    window.setTimeout(() => el.remove(), 420);
  }, wait);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <I18nProvider>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID"}>
          <BrowserRouter>
            <App />
            <AppToaster />
          </BrowserRouter>
        </GoogleOAuthProvider>
      </I18nProvider>
    </ThemeProvider>
  </StrictMode>
);

requestAnimationFrame(() => {
  requestAnimationFrame(dismissBootSplash);
});
