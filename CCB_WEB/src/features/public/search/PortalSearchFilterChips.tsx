import { useEffect, useMemo, useState } from "react";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import type { Region } from "@/features/admin/regions/region.types";
import { useUserSidebarData } from "@/features/user/_shared/shell/useUserSidebarData";
import { ContentLoadingState } from "@/shared/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

type FilterChip = { id: string | null; label: string };

export type PortalSearchFilterChipsProps = {
  periodId: string | null;
  regionId: string | null;
  tagId: string | null;
  onPeriodChange: (id: string | null) => void;
  onRegionChange: (id: string | null) => void;
  onTagChange: (id: string | null) => void;
  className?: string;
};

export function PortalSearchFilterChips({
  periodId,
  regionId,
  tagId,
  onPeriodChange,
  onRegionChange,
  onTagChange,
  className,
}: PortalSearchFilterChipsProps) {
  const { t } = useI18n();
  const { loading, periods, tags } = useUserSidebarData();
  const [regions, setRegions] = useState<FilterChip[]>([{ id: null, label: "all" }]);
  const [regionsLoading, setRegionsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setRegionsLoading(true);
    async function loadRegions() {
      try {
        const rows = await fetchRegions();
        if (cancelled) return;
        setRegions([
          { id: null, label: "all" },
          ...rows.map((region: Region) => ({ id: region.id, label: region.name })),
        ]);
      } catch {
        if (!cancelled) setRegions([{ id: null, label: "all" }]);
      } finally {
        if (!cancelled) setRegionsLoading(false);
      }
    }
    void loadRegions();
    return () => {
      cancelled = true;
    };
  }, []);

  const resolveChipLabel = useMemo(
    () => (chip: FilterChip) =>
      chip.label === "all" ? t("user_sidebar.filter_all") : chip.label,
    [t]
  );

  if (loading || regionsLoading) {
    return (
      <ContentLoadingState
        variant="plain"
        layout="inline"
        className={cn("uc-search-filter__loading", className)}
        spinnerClassName="size-3.5"
      />
    );
  }

  return (
    <div className={cn("uc-search-filter__chips", className)}>
      <FilterChipGroup
        label={t("user_sidebar.period_label")}
        chips={periods}
        activeId={periodId}
        onChange={onPeriodChange}
        resolveLabel={resolveChipLabel}
      />
      <FilterChipGroup
        label={t("user_history.filter_region")}
        chips={regions}
        activeId={regionId}
        onChange={onRegionChange}
        resolveLabel={resolveChipLabel}
      />
      <FilterChipGroup
        label={t("user_sidebar.event_label")}
        chips={tags}
        activeId={tagId}
        onChange={onTagChange}
        resolveLabel={resolveChipLabel}
      />
    </div>
  );
}

function FilterChipGroup({
  label,
  chips,
  activeId,
  onChange,
  resolveLabel,
}: {
  label: string;
  chips: FilterChip[];
  activeId: string | null;
  onChange: (id: string | null) => void;
  resolveLabel: (chip: FilterChip) => string;
}) {
  return (
    <div className="uc-portal-chip-group">
      <p className="uc-portal-chip-group__label">{label}</p>
      <div className="uc-portal-chip-group__list">
        {chips.map((chip) => (
          <button
            key={chip.id ?? "all"}
            type="button"
            className={
              activeId === chip.id ? "uc-portal-chip uc-portal-chip--active" : "uc-portal-chip"
            }
            onClick={() => onChange(chip.id)}
          >
            {resolveLabel(chip)}
          </button>
        ))}
      </div>
    </div>
  );
}
