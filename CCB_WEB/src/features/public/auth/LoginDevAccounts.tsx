import { DEV_LOGIN_ACCOUNTS } from "@/features/public/auth/devLoginAccounts";
import type { useLoginPage } from "@/features/public/auth/useLoginPage";

type LoginDevAccountsProps = Pick<
  ReturnType<typeof useLoginPage>,
  "t" | "loading" | "handleDevLogin"
>;

export function LoginDevAccounts({ t, loading, handleDevLogin }: LoginDevAccountsProps) {
  if (!import.meta.env.DEV) return null;

  return (
    <div className="mt-8 rounded-xl border border-border bg-muted/30 p-4">
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {t("auth.dev_accounts_title")}
      </p>
      <div className="flex flex-col gap-1.5">
        {DEV_LOGIN_ACCOUNTS.map((account) => (
          <button
            key={account.email}
            type="button"
            disabled={loading}
            className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5 text-left text-xs transition-all hover:border-primary/50 hover:bg-accent disabled:opacity-50"
            onClick={() => handleDevLogin(account.email, account.password)}
          >
            <div>
              <span className="block font-semibold text-foreground">
                {t(`auth.dev_role.${account.role}`)}
              </span>
              <span className="text-muted-foreground">
                {account.email} / {account.password}
              </span>
            </div>
            <svg
              className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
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
