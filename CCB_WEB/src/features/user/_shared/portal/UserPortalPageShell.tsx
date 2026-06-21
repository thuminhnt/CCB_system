import type { ReactNode, RefObject } from "react";
import { cn } from "@/lib/utils";

type UserPortalPageShellProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  rootRef?: RefObject<HTMLDivElement | null>;
  /** Extra class on root `.uc-portal` (e.g. immersive full-height layouts). */
  className?: string;
  /** Body spans full width with no top padding — for split-pane pages like history timeline. */
  fullBleedBody?: boolean;
  bodyClassName?: string;
};

/** Editorial page chrome for user portal content routes (cream canvas + chrome band). */
export function UserPortalPageShell({
  eyebrow,
  title,
  description,
  actions,
  children,
  rootRef,
  className,
  fullBleedBody = false,
  bodyClassName,
}: UserPortalPageShellProps) {
  return (
    <div className={cn("uc-portal", className)} ref={rootRef}>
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
      <div
        className={cn(
          "uc-portal__body",
          fullBleedBody && "uc-portal__body--bleed",
          bodyClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}
