import { Button } from "@/ui/button";
import { cn } from "@/lib/utils";

export type SegmentToggleOption<T extends string> = {
  value: T;
  label: string;
};

type SegmentToggleProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: readonly SegmentToggleOption<T>[];
  className?: string;
  ariaLabel?: string;
  /** Portal chrome band — outline pill tabs on maroon header */
  variant?: "default" | "chrome" | "vcb";
};

/** Segmented control — cùng pattern toggle tab trên admin (vd. UsersPage). */
export function SegmentToggle<T extends string>({
  value,
  onChange,
  options,
  className,
  ariaLabel,
  variant = "default",
}: SegmentToggleProps<T>) {
  if (variant === "vcb") {
    return (
      <div
        className={cn("vcb-portal-segment", className)}
        role="group"
        aria-label={ariaLabel}
      >
        {options.map((option) => {
          const isActive = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              className={cn(
                "vcb-portal-segment__btn",
                isActive && "vcb-portal-segment__btn--active"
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

  if (variant === "chrome") {
    return (
      <div
        className={cn("uc-portal-segment", className)}
        role="group"
        aria-label={ariaLabel}
      >
        {options.map((option) => {
          const isActive = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              className={cn(
                "uc-portal-segment__btn",
                isActive && "uc-portal-segment__btn--active"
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

  return (
    <div
      className={cn("inline-flex shrink-0 rounded-md border p-0.5", className)}
      role="group"
      aria-label={ariaLabel}
    >
      {options.map((option) => (
        <Button
          key={option.value}
          type="button"
          size="sm"
          variant={value === option.value ? "default" : "ghost"}
          className={cn("h-8", value !== option.value && "text-muted-foreground")}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
