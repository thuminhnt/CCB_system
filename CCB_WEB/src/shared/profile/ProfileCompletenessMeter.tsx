import { Check, Circle } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

export type ProfileCompletenessItem = {
  key: string;
  labelKey: string;
  done: boolean;
};

type ProfileCompletenessMeterProps = {
  items: ProfileCompletenessItem[];
  className?: string;
};

export function ProfileCompletenessMeter({
  items,
  className,
}: ProfileCompletenessMeterProps) {
  const { t } = useI18n();
  const total = items.length;
  const done = items.filter((i) => i.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const allDone = done === total && total > 0;

  return (
    <div className={cn("vcb-completeness", className)}>
      <div className="vcb-completeness__head">
        <span className="vcb-completeness__title">
          {t("profile.completeness.title")}
        </span>
        <span className="vcb-completeness__percent">
          {t("profile.completeness.percent", { percent })}
        </span>
      </div>
      <div
        className="vcb-completeness__track"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span
          className="vcb-completeness__fill"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="vcb-completeness__hint">
        {allDone
          ? t("profile.completeness.all_done")
          : t("profile.completeness.hint")}
      </p>
      <ul className="vcb-completeness__list">
        {items.map((item) => (
          <li
            key={item.key}
            className={cn(
              "vcb-completeness__item",
              item.done && "vcb-completeness__item--done"
            )}
          >
            <span className="vcb-completeness__icon" aria-hidden="true">
              {item.done ? (
                <Check className="size-3.5" strokeWidth={2.5} />
              ) : (
                <Circle className="size-3.5" strokeWidth={2} />
              )}
            </span>
            <span className="vcb-completeness__label">{t(item.labelKey)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
