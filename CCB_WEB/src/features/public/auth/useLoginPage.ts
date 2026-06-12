import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { CredentialResponse } from "@react-oauth/google";
import {
  forgotPassword,
  login,
  loginWithGoogle,
  registerUser,
} from "@/features/public/auth/authService";
import {
  isValidEmail,
  isValidLoginAccount,
  isValidNationalId,
  validatePasswordStrength,
} from "@/features/public/auth/authValidation";
import { resolvePostLoginPath } from "@/shared/auth/authRouting";
import { setAuth } from "@/lib/authStorage";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { hasFieldErrors } from "@/lib/crudForm";
import type { AuthFieldErrors, AuthMode } from "@/features/public/auth/loginPage.types";

export function useLoginPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = (location.state as { from?: string } | null)?.from;

  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [loginAccount, setLoginAccount] = useState("");
  const [email, setEmail] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [loading, setLoading] = useState(false);

  const clearField = (field: keyof AuthFieldErrors) => {
    setFieldErrors((errs) => {
      const next = { ...errs };
      delete next[field];
      return next;
    });
  };

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setFieldErrors({});
  };

  const validate = (): AuthFieldErrors => {
    const errs: AuthFieldErrors = {};

    if (mode === "login") {
      const trimmedAccount = loginAccount.trim();
      if (!trimmedAccount) {
        errs.account = t("validation.required");
      } else if (!isValidLoginAccount(trimmedAccount)) {
        errs.account = t("validation.login_account_invalid");
      }
      if (!password) errs.password = t("validation.password_required");
      return errs;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errs.email = t("validation.required");
    } else if (!isValidEmail(trimmedEmail)) {
      errs.email = t("validation.email_invalid");
    }

    if (mode === "register") {
      if (!fullName.trim()) errs.fullName = t("validation.full_name_required");
      if (!nationalId.trim()) {
        errs.nationalId = t("validation.national_id_required");
      } else if (!isValidNationalId(nationalId)) {
        errs.nationalId = t("validation.national_id_invalid");
      }
      if (!password) {
        errs.password = t("validation.password_required");
      } else {
        const strength = validatePasswordStrength(password);
        if (!strength.minLength) errs.password = t("validation.password_min_length");
        else if (!strength.hasCase) errs.password = t("validation.password_case_required");
      }
      if (password !== confirmPassword) {
        errs.confirmPassword = t("validation.password_confirm_mismatch");
      }
    }

    return errs;
  };

  const completeAuth = (accessToken: string, user: Parameters<typeof setAuth>[1], refreshToken?: string) => {
    setAuth(accessToken, user, refreshToken);
    navigate(
      resolvePostLoginPath(user.roles, redirectFrom, user.mustChangePassword),
      { replace: true }
    );
  };

  const handleDevLogin = async (accountEmail: string, accountPassword: string) => {
    setLoginAccount(accountEmail);
    setPassword(accountPassword);
    setFieldErrors({});
    setLoading(true);
    try {
      const result = await login(accountEmail, accountPassword);
      completeAuth(result.accessToken, result.user, result.refreshToken);
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "common.request_failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (response: CredentialResponse) => {
    if (!response.credential) return;
    setLoading(true);
    setFieldErrors({});
    try {
      const result = await loginWithGoogle(response.credential);
      completeAuth(result.accessToken, result.user, result.refreshToken);
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "common.request_failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clientErrors = validate();
    if (hasFieldErrors(clientErrors)) {
      setFieldErrors(clientErrors);
      return;
    }
    setFieldErrors({});
    setLoading(true);

    try {
      if (mode === "login") {
        const result = await login(loginAccount.trim(), password);
        completeAuth(result.accessToken, result.user, result.refreshToken);
      } else if (mode === "register") {
        await registerUser({
          fullName: fullName.trim(),
          email: email.trim(),
          nationalId: nationalId.trim(),
          password,
          confirmPassword,
        });
        appToast.success(t("auth.register_success"));
        setMode("login");
        setPassword("");
        setConfirmPassword("");
        setNationalId("");
      } else if (mode === "forgot") {
        await forgotPassword(email.trim());
        appToast.success(t("auth.forgot_password_hint"));
        setMode("login");
      }
    } catch (err: unknown) {
      if (mode === "register") {
        const apiFieldErrors = parseApiFieldErrors(err, t);
        if (hasFieldErrors(apiFieldErrors)) {
          setFieldErrors(apiFieldErrors as AuthFieldErrors);
        } else {
          appToast.error(formatApiError(err, t, "common.request_failed"));
        }
      } else {
        appToast.error(formatApiError(err, t, "common.request_failed"));
      }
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

  const subtitle =
    mode === "login"
      ? t("auth.login_hint")
      : mode === "register"
        ? t("auth.register_hint")
        : t("auth.forgot_password_description");

  const submitLabel = loading
    ? mode === "login"
      ? t("auth.logging_in")
      : t("auth.saving")
    : mode === "login"
      ? t("auth.login_button")
      : mode === "register"
        ? t("auth.register_button")
        : t("auth.forgot_password_button");

  return {
    t,
    mode,
    switchMode,
    fullName,
    setFullName,
    loginAccount,
    setLoginAccount,
    email,
    setEmail,
    nationalId,
    setNationalId,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    fieldErrors,
    clearField,
    loading,
    title,
    subtitle,
    submitLabel,
    handleDevLogin,
    handleGoogleSuccess,
    handleSubmit,
  };
}
