import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import type { NavSwitchLink } from "@/features/admin/_shared/shell/types";

type AppSidebarSwitchLinkProps = {
  link: NavSwitchLink;
  onNavigate?: () => void;
  className?: string;
};

export function AppSidebarSwitchLink({
  link,
  onNavigate,
  className,
}: AppSidebarSwitchLinkProps) {
  const { t } = useI18n();

  return (
    <Link
      to={link.to}
      className={cn("admin-sidebar-nav__switch-link", className)}
      onClick={onNavigate}
    >
      <span>{t(link.labelKey)}</span>
      <ArrowRight className="size-4 shrink-0" strokeWidth={1.75} />
    </Link>
  );
}
