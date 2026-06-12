import { Link } from "react-router-dom";
import { User as UserIcon } from "lucide-react";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { CardListScroll } from "@/shared/ui";
import type { useVeteranDashboardViewModel } from "@/features/veteran/home/useVeteranDashboardViewModel";

type VeteranDashboardProfileCardProps = Pick<
  ReturnType<typeof useVeteranDashboardViewModel>,
  "t" | "veteran" | "account" | "avatarSrc" | "veteranStatusLabel"
>;

export function VeteranDashboardProfileCard({
  t,
  veteran,
  account,
  avatarSrc,
  veteranStatusLabel,
}: VeteranDashboardProfileCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
        <div>
          <CardTitle className="text-base">{t("veteran_home.profile_card.title")}</CardTitle>
          <CardDescription>{t("veteran_home.profile_card.description")}</CardDescription>
        </div>
        <Button asChild variant="outline" size="sm" className="shrink-0">
          <Link to="/profile">{t("veteran_home.edit_profile")}</Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted">
            {avatarSrc ? (
              <img src={avatarSrc} alt="" className="size-full object-cover" />
            ) : (
              <UserIcon className="size-8 text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-lg font-semibold text-brand-brown">{veteran.fullName}</p>
            <p className="text-sm text-muted-foreground">{account.email}</p>
            <Badge variant="outline" className="mt-2">
              {veteranStatusLabel}
            </Badge>
          </div>
        </div>

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">{t("public.veterans.hometown")}</dt>
            <dd className="font-medium">{veteran.hometown ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{t("public.veterans.years")}</dt>
            <dd className="font-medium">
              {veteran.birthYear ?? "—"}
              {veteran.deathYear != null && veteran.deathYear > 0 ? ` — ${veteran.deathYear}` : ""}
            </dd>
          </div>
        </dl>

        {veteran.achievements ? (
          <div>
            <p className="text-sm text-muted-foreground">{t("public.veterans.achievements")}</p>
            <CardListScroll maxHeightClass="max-h-36" className="mt-1">
              <p className="whitespace-pre-wrap text-sm">{veteran.achievements}</p>
            </CardListScroll>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
