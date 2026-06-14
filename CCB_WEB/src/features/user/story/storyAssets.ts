/** Static photo assets for hybrid story scenes (public/story). Alt text via i18n `story.photos.*`. */

export const STORY_PHOTO_ASSETS = {
  nhaRong: "/story/nha-rong-wharf.png",
  baDinh: "/story/ba-dinh-1945.png",
  dienBienPhu: "/story/dien-bien-phu.png",
  reunification: "/story/reunification-1975.png",
} as const;

export type StoryPhotoAssetKey = keyof typeof STORY_PHOTO_ASSETS;

export const STORY_PHOTO_ALT_KEYS: Record<
  StoryPhotoAssetKey,
  "nha_rong" | "ba_dinh" | "dien_bien_phu" | "reunification"
> = {
  nhaRong: "nha_rong",
  baDinh: "ba_dinh",
  dienBienPhu: "dien_bien_phu",
  reunification: "reunification",
};
