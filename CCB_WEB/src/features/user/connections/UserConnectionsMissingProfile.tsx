import { Link } from "react-router-dom";

type UserConnectionsMissingProfileProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
};

export function UserConnectionsMissingProfile({ t }: UserConnectionsMissingProfileProps) {
  return (
    <div className="w-full max-w-2xl">
      <h1 className="text-2xl font-semibold text-brand-brown">{t("user_connections.title")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("user_connections.no_profile")}</p>
      <Link
        to="/profile"
        className="mt-4 inline-block text-sm font-medium text-brand-red hover:underline"
      >
        {t("user_connections.go_profile")}
      </Link>
    </div>
  );
}
