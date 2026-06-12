import { Link } from "react-router-dom";
import { VeteranPortalPageShell } from "@/features/veteran/_shared/shell/VeteranPortalPageShell";
import { Button } from "@/ui/button";

type UserConnectionsMissingProfileProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
};

export function UserConnectionsMissingProfile({ t }: UserConnectionsMissingProfileProps) {
  return (
    <VeteranPortalPageShell
      eyebrow={t("veteran_portal.eyebrow")}
      title={t("user_connections.title")}
      description={t("user_connections.no_profile")}
    >
      <div className="vcb-portal-empty" data-reveal>
        <Button asChild variant="outline">
          <Link to="/profile">{t("user_connections.go_profile")}</Link>
        </Button>
      </div>
    </VeteranPortalPageShell>
  );
}
