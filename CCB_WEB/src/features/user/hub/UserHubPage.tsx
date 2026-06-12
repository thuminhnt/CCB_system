import { PortalFeatureGrid } from "@/features/user/_shared/portal/PortalFeatureGrid";
import { USER_PORTAL_GROUPS } from "@/features/user/_shared/portal/portalFeatures";

/** Hub chức năng user — danh mục đầy đủ theo quyền API. */
export function UserHubPage() {
  return (
    <PortalFeatureGrid
      eyebrowKey="user_hub.eyebrow"
      titleKey="user_hub.title"
      descriptionKey="user_hub.description"
      groups={USER_PORTAL_GROUPS}
    />
  );
}
