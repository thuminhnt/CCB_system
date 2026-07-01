import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type DashboardSectionHeaderProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  /** Chrome band for section at page top; canvas for sections on cream background. */
  variant?: "chrome" | "canvas";
};

export function DashboardSectionHeader({
  title,
  description,
  action,
  variant = "canvas",
}: DashboardSectionHeaderProps) {
  return (
    <header
      className={cn(
        "admin-section-header",
        variant === "chrome" && "admin-section-header--chrome"
      )}
    >
      <div className="admin-section-header__row">
        <h2 className="admin-section-header__title">{title}</h2>
        {action ? <div className="admin-page-header__actions">{action}</div> : null}
      </div>
      {description ? <p className="admin-section-header__desc">{description}</p> : null}
    </header>
  );
}
