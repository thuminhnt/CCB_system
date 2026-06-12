import type { useLoginPage } from "@/features/public/auth/useLoginPage";
import { cn } from "@/lib/utils";

type LoginModeLinksProps = Pick<ReturnType<typeof useLoginPage>, "t" | "mode" | "switchMode">;

export function LoginModeLinks({ t, mode, switchMode }: LoginModeLinksProps) {
  return (
    <div
      className={cn(
        "mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-brand-cream/72",
        mode === "register" && "justify-center text-center sm:justify-start sm:text-left"
      )}
    >
      {mode === "login" && (
        <span>
          {t("auth.no_account_yet")}{" "}
          <button
            type="button"
            className="font-semibold text-brand-gold underline-offset-4 hover:text-brand-cream hover:underline"
            onClick={() => switchMode("register")}
          >
            {t("auth.register_link")}
          </button>
        </span>
      )}
      {mode === "register" && (
        <span>
          {t("auth.have_account_already")}{" "}
          <button
            type="button"
            className="font-semibold text-brand-gold underline-offset-4 hover:text-brand-cream hover:underline"
            onClick={() => switchMode("login")}
          >
            {t("auth.login_button")}
          </button>
        </span>
      )}
      {mode === "forgot" && (
        <button
          type="button"
          className="font-semibold text-brand-gold underline-offset-4 hover:text-brand-cream hover:underline"
          onClick={() => switchMode("login")}
        >
          ← {t("auth.back_to_login")}
        </button>
      )}
    </div>
  );
}
