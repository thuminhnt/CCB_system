import type { ReactNode, RefObject } from "react";
import { PageViewHeader } from "@/shared/ui/PageViewHeader";
import "@/features/veteran/_shared/shell/veteranPortal.css";

type VeteranPortalPageShellProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  rootRef?: RefObject<HTMLDivElement | null>;
};

/** Page chrome cổng CCB — editorial, semantic tokens, khớp shell admin. */
export function VeteranPortalPageShell({
  eyebrow,
  title,
  description,
  actions,
  children,
  rootRef,
}: VeteranPortalPageShellProps) {
  return (
    <div className="vcb-portal" ref={rootRef}>
      <div className="vcb-portal__inner">
        <header className="vcb-portal__page-head" data-reveal>
          {eyebrow ? <p className="vcb-portal__eyebrow">{eyebrow}</p> : null}
          <PageViewHeader title={title} description={description} actions={actions} />
        </header>
        <div className="vcb-portal__content">{children}</div>
      </div>
    </div>
  );
}
