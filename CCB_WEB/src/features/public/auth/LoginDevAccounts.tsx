import { DEV_LOGIN_ACCOUNTS } from "@/features/public/auth/devLoginAccounts";
import type { useLoginPage } from "@/features/public/auth/useLoginPage";

type LoginDevAccountsProps = Pick<
  ReturnType<typeof useLoginPage>,
  "t" | "loading" | "handleDevLogin"
>;

export function LoginDevAccounts({ t, loading, handleDevLogin }: LoginDevAccountsProps) {
  if (!import.meta.env.DEV) return null;

  return (
    <div className="auth-shell__dev-panel">
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-brand-cream/55">
        {t("auth.dev_accounts_title")}
      </p>
      <div className="flex flex-col gap-1.5">
        {DEV_LOGIN_ACCOUNTS.map((account) => (
          <button
            key={account.email}
            type="button"
            disabled={loading}
            className="auth-shell__dev-item flex items-center justify-between px-3 py-2.5 text-left text-xs disabled:opacity-50"
            onClick={() => handleDevLogin(account.email, account.password)}
          >
            <div>
              <span className="block font-semibold text-brand-cream">
                {t(`auth.dev_role.${account.role}`)}
              </span>
              <span className="text-brand-cream/65">
                {account.email} / {account.password}
              </span>
            </div>
            <svg
              className="h-3.5 w-3.5 shrink-0 text-brand-cream/45"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
