import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { forgotPassword, login, registerUser } from "@/features/public/auth/authService";
import { setAuth } from "@/lib/authStorage";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

const getRedirectPath = (roles: string[]) => {
  if (roles.includes("admin")) return "/admin/users";
  return "/admin/profile";
};

export function LoginPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const stateError = (location.state as { error?: string } | null)?.error;

  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (stateError === "admin_required") {
      appToast.error(t("auth.admin_required"));
    }
  }, [stateError, t]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === "login") {
        const result = await login(email, password);
        setAuth(result.accessToken, result.user);
        navigate(getRedirectPath(result.user.roles), { replace: true });
      } else if (mode === "register") {
        await registerUser({ fullName, email, password, confirmPassword });
        appToast.success(t("auth.register_success"));
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      } else if (mode === "forgot") {
        await forgotPassword(email);
        appToast.success(t("auth.forgot_password_hint"));
        setMode("login");
      }
    } catch (err) {
      appToast.error(formatApiError(err, t, "common.request_failed"));
    } finally {
      setLoading(false);
    }
  };

  const title =
    mode === "login"
      ? t("auth.login_title")
      : mode === "register"
      ? t("auth.register_title")
      : t("auth.forgot_password_title");

  const hint =
    mode === "login"
      ? t("auth.login_hint")
      : mode === "register"
      ? t("auth.register_hint")
      : t("auth.forgot_password_description");

  return (
    <div className="flex min-h-svh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <p className="text-sm text-muted-foreground">{hint}</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "register" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="fullName">{t("auth.full_name")}</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">{t("users.fields.email")}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {mode !== "forgot" && (
              <>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="password">{t("auth.password")}</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                {mode === "register" && (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="confirmPassword">{t("auth.confirm_password")}</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                )}
              </>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Spinner data-icon="inline-start" />}
              {loading
                ? mode === "login"
                  ? t("auth.logging_in")
                  : t("auth.saving")
                : mode === "login"
                  ? t("auth.login_button")
                  : mode === "register"
                    ? t("auth.register_button")
                    : t("auth.forgot_password_button")}
            </Button>
          </form>

          <div className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
            {mode === "login" && (
              <>
                <button
                  type="button"
                  className="text-left text-primary underline-offset-4 hover:underline"
                  onClick={() => setMode("forgot")}
                >
                  {t("auth.forgot_password_link")}
                </button>
                <button
                  type="button"
                  className="text-left text-primary underline-offset-4 hover:underline"
                  onClick={() => setMode("register")}
                >
                  {t("auth.register_link")}
                </button>
              </>
            )}
            {mode === "register" && (
              <button
                type="button"
                className="text-left text-primary underline-offset-4 hover:underline"
                onClick={() => setMode("login")}
              >
                {t("auth.already_have_account")}
              </button>
            )}
            {mode === "forgot" && (
              <button
                type="button"
                className="text-left text-primary underline-offset-4 hover:underline"
                onClick={() => setMode("login")}
              >
                {t("auth.back_to_login")}
              </button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
