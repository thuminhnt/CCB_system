import { cn } from "@/lib/utils";

export type PortalFullWidthTabOption<T extends string> = {
  value: T;
  label: string;
};

type PortalFullWidthTabFilterProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: PortalFullWidthTabOption<T>[];
  ariaLabel: string;
};

export function PortalFullWidthTabFilter<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
}: PortalFullWidthTabFilterProps<T>) {
  return (
    <div className="uc-portal-tab-filter" role="tablist" aria-label={ariaLabel}>
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={cn(
              "uc-portal-tab-filter__btn",
              active && "uc-portal-tab-filter__btn--active"
            )}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
