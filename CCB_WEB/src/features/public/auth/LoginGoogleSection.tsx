import { GoogleLogin } from "@react-oauth/google";
import { appToast } from "@/lib/appToast";
import type { useLoginPage } from "@/features/public/auth/useLoginPage";

type LoginGoogleSectionProps = Pick<
  ReturnType<typeof useLoginPage>,
  "t" | "handleGoogleSuccess"
>;

export function LoginGoogleSection({ t, handleGoogleSuccess }: LoginGoogleSectionProps) {
  return (
    <div className="mb-6">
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

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-3 text-xs uppercase tracking-widest text-muted-foreground">
            {t("auth.or_login_with_account")}
          </span>
        </div>
      </div>
    </div>
  );
}
