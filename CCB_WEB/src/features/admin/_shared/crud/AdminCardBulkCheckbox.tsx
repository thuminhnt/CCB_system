import { cn } from "@/lib/utils";

type AdminCardBulkCheckboxProps = {
  id: string;
  checked: boolean;
  onToggle: (id: string) => void;
  ariaLabel: string;
};

export function AdminCardBulkCheckbox({
  id,
  checked,
  onToggle,
  ariaLabel,
}: AdminCardBulkCheckboxProps) {
  return (
    <input
      type="checkbox"
      className={cn("mt-0.5 size-4 shrink-0 rounded border border-input accent-primary")}
      checked={checked}
      aria-label={ariaLabel}
      onChange={() => onToggle(id)}
    />
  );
}
