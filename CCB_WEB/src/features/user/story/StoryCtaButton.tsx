import { useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import {
  markStoryMobileAck,
  readStoryDeviceProfile,
} from "./storyDeviceProfile";
import { StoryMobileWarningModal } from "./StoryMobileWarningModal";

/**
 * Interactive story CTA with mobile warning modal.
 */
export function StoryCtaButton({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const { t } = useI18n();
  const [showModal, setShowModal] = useState(false);

  const goToStory = () => {
    onNavigate?.();
    window.location.href = "/story";
  };

  const handleClick = () => {
    if (readStoryDeviceProfile().isMobile) {
      setShowModal(true);
      return;
    }
    goToStory();
  };

  const handleContinue = () => {
    markStoryMobileAck();
    setShowModal(false);
    goToStory();
  };

  return (
    <>
      {showModal ? (
        <StoryMobileWarningModal onContinue={handleContinue} onClose={() => setShowModal(false)} />
      ) : null}
      <button
        type="button"
        id="story-cta-btn"
        className={cn("uc-btn uc-btn--outline", className)}
        onClick={handleClick}
        aria-label={t("user_home.timeline.story_cta_aria")}
      >
        {t("user_home.timeline.story_cta")}
        <span className="uc-btn__arrow" aria-hidden="true">
          →
        </span>
      </button>
    </>
  );
}
