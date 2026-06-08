import { useEffect } from "react";

const BODY_ATTR = "data-app-shell";
const BODY_VALUE = "user";

/** Gắn scope theme đỏ cho portal (dropdown/select render ra body). */
export function useUserShellScope() {
  useEffect(() => {
    document.body.setAttribute(BODY_ATTR, BODY_VALUE);
    return () => {
      if (document.body.getAttribute(BODY_ATTR) === BODY_VALUE) {
        document.body.removeAttribute(BODY_ATTR);
      }
    };
  }, []);
}
