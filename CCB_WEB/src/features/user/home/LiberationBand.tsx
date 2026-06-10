import { useRef } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { LiberationPalaceScene } from "./LiberationPalaceScene";
import { LiberationTank } from "./LiberationTank";
import {
  LIBERATION_DEBRIS_COUNT,
  LIBERATION_DUST_COUNT,
} from "./liberationBand.constants";
import { useLiberationBandMotion } from "./useLiberationBandMotion";

/**
 * Cinematic scene: tank 390 drives left → right and breaches the palace gate.
 * Plays automatically once when scrolled into view (no pin — avoids layout bugs).
 */
export function LiberationBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tankRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  useLiberationBandMotion(sectionRef, stageRef, tankRef);

  return (
    <section
      ref={sectionRef}
      className="uc-liberation"
      aria-label={t("user_home.liberation.aria")}
    >
      <div ref={stageRef} className="uc-liberation__stage">
        <div className="uc-liberation__sky" aria-hidden="true" />
        <div className="uc-liberation__road-bed" aria-hidden="true" />
        <div className="uc-liberation__spotlight" aria-hidden="true" />
        <div className="uc-liberation__flash" aria-hidden="true" />
        <div className="uc-liberation__impact-cloud" aria-hidden="true" />

        <LiberationPalaceScene />
        <LiberationTank ref={tankRef} />

        <div className="uc-liberation__track-dusts" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={`track-${i}`}
              className="uc-liberation__track-dust"
              style={{ left: `${6 + i * 7}%`, bottom: `${14 + (i % 2)}%` }}
            />
          ))}
        </div>

        <div className="uc-liberation__dusts" aria-hidden="true">
          {Array.from({ length: LIBERATION_DUST_COUNT }).map((_, i) => (
            <span
              key={`dust-${i}`}
              className="uc-liberation__dust-bit"
              style={{
                left: `${50 + (i % 6) * 2.2}%`,
                bottom: `${18 + (i % 4) * 2.5}%`,
              }}
            />
          ))}
        </div>

        <div className="uc-liberation__debris" aria-hidden="true">
          {Array.from({ length: LIBERATION_DEBRIS_COUNT }).map((_, i) => (
            <span
              key={`debris-${i}`}
              className="uc-liberation__debris-bit"
              style={{
                left: `${54 + (i % 3) * 3}%`,
                bottom: `${22 + (i % 2) * 3}%`,
              }}
            />
          ))}
        </div>

        <div className="uc-liberation__caption">
          <p className="uc-liberation__date">{t("user_home.liberation.date")}</p>
          <p className="uc-liberation__title">{t("user_home.liberation.title")}</p>
          <p className="uc-liberation__subtitle">{t("user_home.liberation.subtitle")}</p>
        </div>

        <div className="uc-liberation__veil" aria-hidden="true" />
        <div className="uc-liberation__grain" aria-hidden="true" />
      </div>
    </section>
  );
}
