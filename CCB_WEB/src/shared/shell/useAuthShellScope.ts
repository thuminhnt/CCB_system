import { useLayoutEffect } from "react";

const BODY_ATTR = "data-app-shell";
const BODY_VALUE = "auth";

/** Gắn scope theme auth (login/register/forbidden) — toast + portal render ra body. */
export function useAuthShellScope() {
  useLayoutEffect(() => {
    document.body.setAttribute(BODY_ATTR, BODY_VALUE);
    return () => {
      if (document.body.getAttribute(BODY_ATTR) === BODY_VALUE) {
        document.body.removeAttribute(BODY_ATTR);
      }
    };
  }, []);
}
