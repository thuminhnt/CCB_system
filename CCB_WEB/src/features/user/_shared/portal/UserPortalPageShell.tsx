import type { ReactNode, RefObject } from "react";
import { cn } from "@/lib/utils";

type UserPortalPageShellProps = {
  /** Hide the cream title band (e.g. history portal uses hero-only chrome). */
  hideBand?: boolean;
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
  /** Animate the chrome band on scroll reveal (disable on fixed-viewport pages). */
  revealBand?: boolean;
  bodyClassName?: string;
  /** Center action row (e.g. library category tabs) below the band title. */
  centerBandActions?: boolean;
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
  revealBand = true,
  hideBand = false,
  bodyClassName,
  centerBandActions = false,
}: UserPortalPageShellProps) {
  const eyebrowHero = Boolean(eyebrow);

  return (
    <div className={cn("uc-portal", className)} ref={rootRef}>
      {!hideBand ? (
        <header className="uc-portal__band" {...(revealBand ? { "data-reveal": true } : {})}>
          <div
            className={cn(
              "uc-portal__band-inner",
              eyebrowHero && "uc-portal__band-inner--eyebrow-hero",
              centerBandActions && "uc-portal__band-inner--center-actions"
            )}
          >
            <div className="uc-portal__band-copy">
              {eyebrowHero ? (
                <h1 className="uc-portal__eyebrow uc-portal__eyebrow--hero">{eyebrow}</h1>
              ) : (
                <>
                  <h1 className="uc-portal__title">{title}</h1>
                  {description ? <p className="uc-portal__desc">{description}</p> : null}
                </>
              )}
            </div>
            {actions ? <div className="uc-portal__band-actions">{actions}</div> : null}
          </div>
        </header>
      ) : null}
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
