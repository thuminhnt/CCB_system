import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchMyVeteranProfile } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { VeteranParticipationPanel } from "@/features/user/veteran/VeteranParticipationPanel";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";

export function VeteranRegistrationsPage() {
  const { t } = useI18n();
  const [profile, setProfile] = useState<Veteran | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setProfileMissing(false);
    async function loadProfile() {
      try {
        const v = await fetchMyVeteranProfile();
        if (!cancelled) setProfile(v);
      } catch {
        if (!cancelled) {
          setProfile(null);
          setProfileMissing(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-48 items-center justify-center">
        <Spinner className="size-4 text-muted-foreground" />
      </div>
    );
  }

  if (profileMissing || !profile) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-3">
        <h1 className="text-xl font-semibold">{t("veteran_registrations.page_title")}</h1>
        <p className="text-sm text-muted-foreground">{t("profile.veteran_not_linked")}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("veteran_registrations.page_title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("veteran_registrations.page_description")}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/events">{t("veteran_registrations.browse_events")}</Link>
        </Button>
      </header>
      <VeteranParticipationPanel veteranId={profile.id} showHeader={false} />
    </div>
  );
}
