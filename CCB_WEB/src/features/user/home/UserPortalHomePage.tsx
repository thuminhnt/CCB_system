import { UserHomePage } from "@/features/user/home/UserHomePage";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { useI18n } from "@/i18n/I18nProvider";

/** Trang chủ trong shell user (header + sidebar + footer). */
export function UserPortalHomePage() {
  const { t } = useI18n();

  return (
    <>
      <PageMeta
        title={t("public.landing.meta_title")}
        description={t("public.landing.meta_description")}
      />
      <UserHomePage />
    </>
  );
}
