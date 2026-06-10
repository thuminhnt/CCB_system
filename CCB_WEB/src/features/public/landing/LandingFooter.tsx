import { Facebook, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { LandingLogo } from "./LandingLogo";

const QUICK_LINK_KEYS = [
  { key: "intro", labelKey: "user_footer.links.intro" },
  { key: "community", labelKey: "user_footer.links.community" },
  { key: "activities", labelKey: "user_footer.links.activities" },
  { key: "lookup", labelKey: "public.nav.veterans" },
  { key: "archives", labelKey: "user_footer.links.archives" },
  { key: "news", labelKey: "user_footer.links.news" },
] as const;

const SERVICE_KEYS = [
  "profile",
  "events",
  "housing",
  "library",
  "map",
  "legal",
] as const;

const SOCIAL_ICONS = [Facebook, Youtube, Mail] as const;

export function LandingFooter() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer id="lien-he" className="bg-brand-maroon text-brand-cream">
      <div className="container-ccb grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-5">
          <LandingLogo variant="light" />
          <p className="text-sm leading-relaxed text-brand-cream/80">
            {t("public.landing.footer_description")}
          </p>
          <div className="flex gap-3">
            {SOCIAL_ICONS.map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex size-10 items-center justify-center rounded-full border border-brand-cream/20 text-brand-cream/80 transition-colors hover:border-brand-gold/50 hover:text-brand-gold"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="mb-5 text-base font-medium tracking-wide text-brand-gold">
            {t("user_footer.quick_links")}
          </h4>
          <ul className="space-y-3">
            {QUICK_LINK_KEYS.map((item) => (
              <li key={item.key}>
                <a
                  href="#"
                  className="text-sm text-brand-cream/80 transition-colors hover:text-brand-cream"
                >
                  {t(item.labelKey)}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-5 text-base font-medium tracking-wide text-brand-gold">
            {t("user_footer.services_heading")}
          </h4>
          <ul className="space-y-3">
            {SERVICE_KEYS.map((key) => (
              <li key={key}>
                <a
                  href="#"
                  className="text-sm text-brand-cream/80 transition-colors hover:text-brand-cream"
                >
                  {t(`user_footer.services.${key}`)}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-5">
          <h4 className="text-base font-medium tracking-wide text-brand-gold">
            {t("user_footer.contact")}
          </h4>
          <ul className="space-y-3 text-sm text-brand-cream/80">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-red" />
              {t("user_footer.address")}
            </li>
            <li className="flex gap-3">
              <Phone className="size-4 shrink-0 text-brand-red" />
              {t("user_footer.phone")}
            </li>
            <li className="flex gap-3">
              <Mail className="size-4 shrink-0 text-brand-red" />
              {t("user_footer.email")}
            </li>
          </ul>
          <div className="rounded-xl border border-brand-cream/10 bg-brand-cream/5 p-4">
            <p className="text-xs text-brand-gold">{t("user_footer.hotline_label")}</p>
            <p className="text-base font-semibold text-brand-cream">
              {t("user_footer.hotline_number")}
            </p>
          </div>
        </div>
      </div>
      <div className="border-t border-brand-cream/10">
        <div className="container-ccb flex flex-wrap items-center justify-between gap-4 py-5 text-xs text-brand-cream/80">
          <p>{t("user_footer.copyright", { year })}</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-brand-cream">
              {t("user_footer.legal.terms")}
            </a>
            <a href="#" className="hover:text-brand-cream">
              {t("user_footer.legal.privacy")}
            </a>
            <a href="#" className="hover:text-brand-cream">
              {t("user_footer.legal.sitemap")}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
