import { useSyncExternalStore } from "react";

function subscribe(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.body, { attributes: true, attributeFilter: ["data-app-shell"] });
  return () => observer.disconnect();
}

function getSnapshot() {
  return document.body.getAttribute("data-app-shell") === "user";
}

function getServerSnapshot() {
  return false;
}

/** True when user portal shell is active (`useUserShellScope`). */
export function useIsUserAppShell() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
