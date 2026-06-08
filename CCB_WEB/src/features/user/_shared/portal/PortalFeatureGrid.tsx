import { Link } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import type { PortalFeatureGroup } from "@/features/user/_shared/portal/portalFeatures";
import "./portalFeatureGrid.css";

type PortalFeatureGridProps = {
  titleKey: string;
  descriptionKey?: string;
  groups: PortalFeatureGroup[];
};

export function PortalFeatureGrid({
  titleKey,
  descriptionKey,
  groups,
}: PortalFeatureGridProps) {
  const { t } = useI18n();

  return (
    <div className="portal-feature-grid">
      <header className="portal-feature-grid__header">
        <h1 className="portal-feature-grid__title">{t(titleKey)}</h1>
        {descriptionKey ? (
          <p className="portal-feature-grid__desc">{t(descriptionKey)}</p>
        ) : null}
      </header>
      {groups.map((group) => (
        <section key={group.groupKey} className="portal-feature-grid__section">
          <h2 className="portal-feature-grid__group-title">{t(group.groupKey)}</h2>
          <ul className="portal-feature-grid__list">
            {group.items.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="portal-feature-grid__card">
                  <span className="portal-feature-grid__card-title">
                    {t(item.labelKey)}
                  </span>
                  <span className="portal-feature-grid__card-desc">
                    {t(item.descriptionKey)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
