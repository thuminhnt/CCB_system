import type { StoryVideoAsset } from "./storyVideoAssets";

export type StoryVideoLoadResult = {
  video: HTMLVideoElement;
  cleanup: () => void;
};

/** Loads a muted loop video; resolves null when file missing or unsupported. */
export function loadStoryCinemagraph(asset: StoryVideoAsset): Promise<StoryVideoLoadResult | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.preload = "auto";
    video.crossOrigin = "anonymous";

    if (asset.poster) {
      video.poster = asset.poster;
    }

    let settled = false;
    const finish = (result: StoryVideoLoadResult | null) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const cleanup = () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.remove();
    };

    video.addEventListener(
      "loadeddata",
      () => {
        finish({ video, cleanup });
      },
      { once: true }
    );

    video.addEventListener(
      "error",
      () => {
        cleanup();
        finish(null);
      },
      { once: true }
    );

    if (asset.webm) {
      const sourceWebm = document.createElement("source");
      sourceWebm.src = asset.webm;
      sourceWebm.type = "video/webm";
      video.appendChild(sourceWebm);
    }

    const sourceMp4 = document.createElement("source");
    sourceMp4.src = asset.src;
    sourceMp4.type = "video/mp4";
    video.appendChild(sourceMp4);

    video.load();
  });
}

export function syncStoryVideoPlayback(video: HTMLVideoElement, shouldPlay: boolean): void {
  if (shouldPlay) {
    if (video.paused) {
      void video.play().catch(() => {
        /* autoplay policy — ignore */
      });
    }
    return;
  }
  if (!video.paused) {
    video.pause();
  }
}
