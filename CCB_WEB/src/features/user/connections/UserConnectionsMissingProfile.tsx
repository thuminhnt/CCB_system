import { Link } from "react-router-dom";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { Button } from "@/ui/button";

type UserConnectionsMissingProfileProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
};

export function UserConnectionsMissingProfile({ t }: UserConnectionsMissingProfileProps) {
  return (
    <UserPortalPageShell
      eyebrow={t("user_connections.eyebrow")}
      title={t("user_connections.title")}
      description={t("user_connections.no_profile")}
    >
      <div className="uc-portal-empty" data-reveal>
        <Button asChild variant="outline">
          <Link to="/profile">{t("user_connections.go_profile")}</Link>
        </Button>
      </div>
    </UserPortalPageShell>
  );
}
