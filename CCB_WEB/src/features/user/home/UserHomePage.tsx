import { useRef, useState, type CSSProperties } from "react";
import { useLocation } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { hasRole, isVeteran } from "@/lib/authStorage";
import { registerForCommunityEvent } from "@/features/admin/community-events/communityEventsService";
import { isVeteranOnlyEvent } from "@/features/admin/community-events/communityEvent.types";
import type { UserHomeEventCard } from "@/features/user/home/userHomeService";
import { LiberationBand } from "@/features/user/home/LiberationBand";
import { UserHomeHero } from "@/features/user/home/UserHomeHero";
import { UserHomeStatsSection } from "@/features/user/home/UserHomeStatsSection";
import { UserHomeFeaturesSection } from "@/features/user/home/UserHomeFeaturesSection";
import { UserHomePaintingFlow } from "@/features/user/home/UserHomePaintingFlow";
import { UserHomeVoicesSection } from "@/features/user/home/UserHomeVoicesSection";
import { useUserHomeData } from "@/features/user/home/useUserHomeData";
import {
  useUserHomePageMotion,
  useUserHomeRevealReady,
} from "@/features/user/home/useUserHomePageMotion";
import { USER_HOME_IMAGES, VPNA_FOUNDED_YEAR } from "@/features/user/home/userHomeContent";
import "@/features/user/home/userHome.css";

export function UserHomePage() {
  const { t, locale } = useI18n();
  const location = useLocation();
  const rootRef = useRef<HTMLDivElement>(null);
  const { stats, events, veterans, isLoading, refresh } = useUserHomeData();
  const [registeringId, setRegisteringId] = useState<string | null>(null);

  const veteranPortal = isVeteran() && location.pathname.startsWith("/veteran");
  const currentYear = new Date().getFullYear();
  const heroBadgeParams = {
    years: currentYear - VPNA_FOUNDED_YEAR,
    foundedYear: VPNA_FOUNDED_YEAR,
    currentYear,
  };

  const revealReady = useUserHomeRevealReady(isLoading);
  useUserHomePageMotion(rootRef, revealReady);

  const handleRegister = async (event: UserHomeEventCard) => {
    if (isVeteranOnlyEvent(event) && !hasRole("veteran")) {
      appToast.error(t("user_home.events.register_requires_veteran"));
      return;
    }
    setRegisteringId(event.id);
    try {
      await registerForCommunityEvent(event.id);
      appToast.success(t("user_home.events.register_success"));
      await refresh();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "user_home.events.register_failed"));
    } finally {
      setRegisteringId(null);
    }
  };

  const paintingBgStyle = {
    "--uc-painting-bg": `url(${USER_HOME_IMAGES.bodoi})`,
  } as CSSProperties;

  return (
    <div className="uc-home" ref={rootRef} style={paintingBgStyle}>
      <UserHomeHero t={t} heroBadgeParams={heroBadgeParams} />
      <UserHomeStatsSection t={t} locale={locale} stats={stats} isLoading={isLoading} />
      <UserHomeFeaturesSection t={t} veteranPortal={veteranPortal} />
      <LiberationBand />
      <UserHomePaintingFlow
        t={t}
        locale={locale}
        events={events}
        registeringId={registeringId}
        onRegister={(event) => void handleRegister(event)}
      />
      <UserHomeVoicesSection t={t} veterans={veterans} />
    </div>
  );
}
