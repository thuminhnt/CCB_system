import { useRef } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import type { PortalFeatureGroup } from "@/features/user/_shared/portal/portalFeatures";
import { useReveal } from "@/shared/motion/useReveal";
import "./portalFeatureGrid.css";

type PortalFeatureGridProps = {
  titleKey: string;
  descriptionKey?: string;
  eyebrowKey?: string;
  groups: PortalFeatureGroup[];
};

export function PortalFeatureGrid({
  titleKey,
  descriptionKey,
  eyebrowKey,
  groups,
}: PortalFeatureGridProps) {
  const { t } = useI18n();
  const rootRef = useRef<HTMLDivElement>(null);
  const itemCount = groups.reduce((sum, group) => sum + group.items.length, 0);
  useReveal(rootRef, {}, [itemCount]);

  let globalIndex = 0;

  return (
    <div className="portal-feature-grid" ref={rootRef}>
      <header className="portal-feature-grid__band" data-reveal>
        <div className="portal-feature-grid__band-inner">
          {eyebrowKey ? (
            <p className="portal-feature-grid__eyebrow">{t(eyebrowKey)}</p>
          ) : null}
          <h1 className="portal-feature-grid__title">{t(titleKey)}</h1>
          {descriptionKey ? (
            <p className="portal-feature-grid__desc">{t(descriptionKey)}</p>
          ) : null}
        </div>
      </header>
      <div className="portal-feature-grid__body">
        {groups.map((group) => (
          <section key={group.groupKey} data-reveal>
            <h2 className="portal-feature-grid__section-kicker">{t(group.groupKey)}</h2>
            <ul className="portal-feature-grid__list">
              {group.items.map((item) => {
                globalIndex += 1;
                const indexLabel = String(globalIndex).padStart(2, "0");
                return (
                  <li key={item.to}>
                    <Link to={item.to} className="portal-feature-grid__card" data-reveal>
                      <span className="portal-feature-grid__index" aria-hidden="true">
                        {indexLabel}
                      </span>
                      <span className="portal-feature-grid__card-body">
                        <span className="portal-feature-grid__card-title">
                          {t(item.labelKey)}
                        </span>
                        <span className="portal-feature-grid__card-desc">
                          {t(item.descriptionKey)}
                        </span>
                      </span>
                      <span className="portal-feature-grid__go" aria-hidden="true">
                        →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
