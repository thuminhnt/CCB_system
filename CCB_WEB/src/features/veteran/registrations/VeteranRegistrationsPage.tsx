import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { fetchMyVeteranProfile } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { VeteranParticipationPanel } from "@/features/user/veteran/VeteranParticipationPanel";
import { VeteranPortalPageShell } from "@/features/veteran/_shared/shell/VeteranPortalPageShell";
import { useReveal } from "@/shared/motion/useReveal";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";

export function VeteranRegistrationsPage() {
  const { t } = useI18n();
  const [profile, setProfile] = useState<Veteran | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, { duration: 0.55, stagger: 0.06 }, [loading, profileMissing]);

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
      <div className="vcb-portal-empty min-h-[50vh]">
        <Spinner className="size-4" />
      </div>
    );
  }

  if (profileMissing || !profile) {
    return (
      <VeteranPortalPageShell
        rootRef={rootRef}
        eyebrow={t("veteran_portal.eyebrow")}
        title={t("veteran_registrations.page_title")}
        description={t("profile.veteran_not_linked")}
      >
        <div className="vcb-portal-empty" data-reveal>
          <Button asChild variant="outline">
            <Link to="/profile">{t("user_connections.go_profile")}</Link>
          </Button>
        </div>
      </VeteranPortalPageShell>
    );
  }

  return (
    <VeteranPortalPageShell
      rootRef={rootRef}
      eyebrow={t("veteran_portal.eyebrow")}
      title={t("veteran_registrations.page_title")}
      description={t("veteran_registrations.page_description")}
      actions={
        <Button asChild size="sm" variant="outline">
          <Link to="/events">
            <CalendarDays data-icon="inline-start" className="size-4" />
            {t("veteran_registrations.browse_events")}
          </Link>
        </Button>
      }
    >
      <div className="w-full" data-reveal>
        <VeteranParticipationPanel veteranId={profile.id} showHeader={false} />
      </div>
    </VeteranPortalPageShell>
  );
}
