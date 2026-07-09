import type { ReactNode, RefObject } from "react";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import "@/features/user/_shared/portal/userPortalPages.css";
import "@/features/veteran/_shared/shell/veteranPortal.css";

type VeteranPortalPageShellProps = {
  /** Hide the cream title band — sidebar/header đã đủ ngữ cảnh (mục 14.0.3). */
  hideBand?: boolean;
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  rootRef?: RefObject<HTMLDivElement | null>;
  /** Extra class on the portal body — e.g. để mở rộng bề rộng canvas cho layout nhiều cột. */
  bodyClassName?: string;
};

/** Page chrome cổng CCB — dùng chung band maroon + canvas kem với portal user. */
export function VeteranPortalPageShell({
  hideBand,
  eyebrow,
  title,
  description,
  actions,
  children,
  rootRef,
  bodyClassName,
}: VeteranPortalPageShellProps) {
  return (
    <UserPortalPageShell
      rootRef={rootRef}
      hideBand={hideBand}
      eyebrow={eyebrow ?? undefined}
      title={title}
      description={description}
      actions={actions}
      className="vcb-portal"
      bodyClassName={bodyClassName}
    >
      <div className="vcb-portal__content">{children}</div>
    </UserPortalPageShell>
  );
}
