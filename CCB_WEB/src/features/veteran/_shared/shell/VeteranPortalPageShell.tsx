import type { ReactNode, RefObject } from "react";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import "@/features/user/_shared/portal/userPortalPages.css";
import "@/features/veteran/_shared/shell/veteranPortal.css";

type VeteranPortalPageShellProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  rootRef?: RefObject<HTMLDivElement | null>;
};

/** Page chrome cổng CCB — dùng chung band maroon + canvas kem với portal user. */
export function VeteranPortalPageShell({
  eyebrow,
  title,
  description,
  actions,
  children,
  rootRef,
}: VeteranPortalPageShellProps) {
  return (
    <UserPortalPageShell
      rootRef={rootRef}
      eyebrow={eyebrow ?? undefined}
      title={title}
      description={description}
      actions={actions}
      className="vcb-portal"
    >
      <div className="vcb-portal__content">{children}</div>
    </UserPortalPageShell>
  );
}
