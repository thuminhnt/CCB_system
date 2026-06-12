import type { ReactNode, RefObject } from "react";

type UserPortalPageShellProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  rootRef?: RefObject<HTMLDivElement | null>;
};

/** Editorial page chrome for user portal content routes (cream canvas + chrome band). */
export function UserPortalPageShell({
  eyebrow,
  title,
  description,
  actions,
  children,
  rootRef,
}: UserPortalPageShellProps) {
  return (
    <div className="uc-portal" ref={rootRef}>
      <header className="uc-portal__band" data-reveal>
        <div className="uc-portal__band-inner">
          <div className="uc-portal__band-copy">
            {eyebrow ? <p className="uc-portal__eyebrow">{eyebrow}</p> : null}
            <h1 className="uc-portal__title">{title}</h1>
            {description ? <p className="uc-portal__desc">{description}</p> : null}
          </div>
          {actions ? <div className="uc-portal__band-actions">{actions}</div> : null}
        </div>
      </header>
      <div className="uc-portal__body">{children}</div>
    </div>
  );
}
