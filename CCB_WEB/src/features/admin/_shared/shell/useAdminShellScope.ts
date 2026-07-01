import { useEffect } from "react";

const BODY_ATTR = "data-app-shell";
const BODY_VALUE = "admin";

/** Gắn scope theme portal cho admin (dropdown/select render ra body). */
export function useAdminShellScope() {
  useEffect(() => {
    document.body.setAttribute(BODY_ATTR, BODY_VALUE);
    return () => {
      if (document.body.getAttribute(BODY_ATTR) === BODY_VALUE) {
        document.body.removeAttribute(BODY_ATTR);
      }
    };
  }, []);
}
