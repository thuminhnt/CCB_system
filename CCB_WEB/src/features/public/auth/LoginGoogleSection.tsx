import { useEffect, useState } from "react";
import { API_BASE_URL } from "@/config";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { appToast } from "@/lib/appToast";
import type { useLoginPage } from "@/features/public/auth/useLoginPage";

type LoginGoogleSectionProps = Pick<
  ReturnType<typeof useLoginPage>,
  "t" | "handleGoogleSuccess"
>;

export function LoginGoogleSection({ t, handleGoogleSuccess }: LoginGoogleSectionProps) {
  const [clientId, setClientId] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE_URL}/api/auth/google/client-id`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((config) => {
        const id = config?.clientId || import.meta.env.VITE_GOOGLE_CLIENT_ID;
        if (id?.endsWith(".apps.googleusercontent.com") && !id.startsWith("YOUR_")) {
          setClientId(id);
        }
      })
      .catch(() => {
        // Email login remains available when the API cannot provide Google configuration.
      });
    return () => controller.abort();
  }, []);

  if (!clientId) return null;

  return (
    <div className="mb-6">
      <GoogleOAuthProvider clientId={clientId}>
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => appToast.error(t("auth.google_login_failed"))}
            width="360"
            theme="outline"
            shape="rectangular"
            text="continue_with"
          />
        </div>
      </GoogleOAuthProvider>

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="auth-shell__divider-label px-3 text-xs uppercase tracking-widest">
            {t("auth.or_login_with_account")}
          </span>
        </div>
      </div>
    </div>
  );
}
