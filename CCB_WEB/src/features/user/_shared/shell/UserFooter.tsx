import { Link } from "react-router-dom";
import { Facebook, Mail, MapPin, Phone, Star, Youtube } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import {
  USER_FOOTER_LEGAL_LINKS,
  USER_FOOTER_QUICK_LINKS,
  USER_FOOTER_SERVICES,
  USER_FOOTER_SOCIAL,
  type UserFooterLink,
} from "@/features/user/_shared/shell/userFooterContent";
import "./userFooter.css";

const SOCIAL_ICONS = {
  facebook: Facebook,
  youtube: Youtube,
  email: Mail,
} as const;

function FooterLink({
  item,
  className = "user-footer__link",
}: {
  item: UserFooterLink;
  className?: string;
}) {
  const { t } = useI18n();
  const label = t(item.labelKey);

  if (item.to) {
    return (
      <Link to={item.to} className={className}>
        {label}
      </Link>
    );
  }

  return (
    <a href={item.href ?? "#"} className={className}>
      {label}
    </a>
  );
}

function WaveDivider() {
  return (
    <div className="user-footer__wave" aria-hidden>
      {Array.from({ length: 16 }).map((_, index) => (
        <span key={`filled-${index}`} className="user-footer__wave-star" />
      ))}
      {Array.from({ length: 16 }).map((_, index) => (
        <span
          key={`outline-${index}`}
          className="user-footer__wave-star user-footer__wave-star--outline"
        />
      ))}
    </div>
  );
}

export function UserFooter() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="user-footer">
      <WaveDivider />

      <div className="user-footer__main">
        <div className="user-footer__grid">
          <div>
            <div className="user-footer__brand-row">
              <div className="user-footer__logo" aria-hidden>
                <Star className="size-7 fill-brand-gold text-brand-gold" strokeWidth={1.5} />
              </div>
              <div>
                <p className="user-footer__brand-title">{t("user_footer.brand_title")}</p>
                <p className="user-footer__brand-subtitle">
                  {t("user_footer.brand_subtitle")}
                </p>
              </div>
            </div>
            <p className="user-footer__desc">{t("user_footer.description")}</p>
            <div className="user-footer__social">
              {USER_FOOTER_SOCIAL.map(({ labelKey, href, icon }) => {
                const Icon = SOCIAL_ICONS[icon];
                return (
                  <a
                    key={labelKey}
                    href={href}
                    className="user-footer__social-link"
                    aria-label={t(labelKey)}
                  >
                    <Icon className="size-4" strokeWidth={1.75} />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="user-footer__heading">{t("user_footer.quick_links")}</h4>
            <ul className="user-footer__list">
              {USER_FOOTER_QUICK_LINKS.map((item) => (
                <li key={item.labelKey}>
                  <FooterLink item={item} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="user-footer__heading">{t("user_footer.services_heading")}</h4>
            <ul className="user-footer__list">
              {USER_FOOTER_SERVICES.map((item) => (
                <li key={item.labelKey}>
                  <FooterLink item={item} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="user-footer__heading">{t("user_footer.contact")}</h4>
            <ul className="user-footer__list">
              <li className="user-footer__contact-item">
                <MapPin className="user-footer__contact-icon size-4" strokeWidth={1.75} />
                <span>{t("user_footer.address")}</span>
              </li>
              <li className="user-footer__contact-item">
                <Phone className="user-footer__contact-icon size-4" strokeWidth={1.75} />
                <a href="tel:+842438253789" className="user-footer__link">
                  {t("user_footer.phone")}
                </a>
              </li>
              <li className="user-footer__contact-item">
                <Mail className="user-footer__contact-icon size-4" strokeWidth={1.75} />
                <a href="mailto:lienhe@hoiccb.vn" className="user-footer__link">
                  {t("user_footer.email")}
                </a>
              </li>
            </ul>
            <div className="user-footer__hotline">
              <p className="user-footer__hotline-label">{t("user_footer.hotline_label")}</p>
              <p className="user-footer__hotline-number">{t("user_footer.hotline_number")}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="user-footer__bottom">
        <div className="user-footer__bottom-inner">
          <p className="user-footer__copyright">
            {t("user_footer.copyright", { year })}
          </p>
          <div className="user-footer__legal">
            {USER_FOOTER_LEGAL_LINKS.map((item) => (
              <FooterLink
                key={item.labelKey}
                item={item}
                className="user-footer__legal-link"
              />
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
