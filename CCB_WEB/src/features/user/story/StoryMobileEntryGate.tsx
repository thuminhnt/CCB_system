import { useEffect, useState, type ReactNode } from "react";
import { hasStoryMobileAck, markStoryMobileAck } from "./storyDeviceProfile";
import { StoryMobileWarningModal } from "./StoryMobileWarningModal";

type StoryMobileEntryGateProps = {
  isMobile: boolean;
  children: ReactNode;
};

export function StoryMobileEntryGate({ isMobile, children }: StoryMobileEntryGateProps) {
  const [acknowledged, setAcknowledged] = useState(() => !isMobile || hasStoryMobileAck());

  useEffect(() => {
    if (!isMobile || hasStoryMobileAck()) {
      setAcknowledged(true);
    }
  }, [isMobile]);

  const handleContinue = () => {
    markStoryMobileAck();
    setAcknowledged(true);
  };

  if (!acknowledged) {
    return (
      <StoryMobileWarningModal
        onContinue={handleContinue}
        onClose={() => window.history.back()}
      />
    );
  }

  return children;
}
