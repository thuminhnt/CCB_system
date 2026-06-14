import { useEffect, useState } from "react";
import {
  readStoryDeviceProfile,
  STORY_MOBILE_MAX_WIDTH,
  type StoryDeviceProfile,
} from "./storyDeviceProfile";

export function useStoryDeviceProfile(): StoryDeviceProfile {
  const [profile, setProfile] = useState(readStoryDeviceProfile);

  useEffect(() => {
    const update = () => setProfile(readStoryDeviceProfile());
    const mobileMq = window.matchMedia(`(max-width: ${STORY_MOBILE_MAX_WIDTH}px)`);
    const coarseMq = window.matchMedia("(pointer: coarse)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    mobileMq.addEventListener("change", update);
    coarseMq.addEventListener("change", update);
    reducedMq.addEventListener("change", update);
    window.addEventListener("resize", update);

    return () => {
      mobileMq.removeEventListener("change", update);
      coarseMq.removeEventListener("change", update);
      reducedMq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return profile;
}
