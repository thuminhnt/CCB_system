import type { useLoginPage } from "@/features/public/auth/useLoginPage";

type LoginModeLinksProps = Pick<ReturnType<typeof useLoginPage>, "t" | "mode" | "switchMode">;

export function LoginModeLinks({ t, mode, switchMode }: LoginModeLinksProps) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      {mode === "login" && (
        <span className="text-muted-foreground">
          {t("auth.no_account_yet")}{" "}
          <button
            type="button"
            className="font-medium text-primary underline-offset-4 hover:underline"
            onClick={() => switchMode("register")}
          >
            {t("auth.register_link")}
          </button>
        </span>
      )}
      {mode === "register" && (
        <span className="text-muted-foreground">
          {t("auth.have_account_already")}{" "}
          <button
            type="button"
            className="font-medium text-primary underline-offset-4 hover:underline"
            onClick={() => switchMode("login")}
          >
            {t("auth.login_button")}
          </button>
        </span>
      )}
      {mode === "forgot" && (
        <button
          type="button"
          className="font-medium text-primary underline-offset-4 hover:underline"
          onClick={() => switchMode("login")}
        >
          ← {t("auth.back_to_login")}
        </button>
      )}
    </div>
  );
}
