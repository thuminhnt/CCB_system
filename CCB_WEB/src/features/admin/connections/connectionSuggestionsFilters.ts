import {
  CONNECTION_SUGGESTIONS_ALL_VALUE,
  CONNECTION_SUGGESTIONS_SAME_PERIOD_VALUE,
  CONNECTION_SUGGESTIONS_SAME_REGION_VALUE,
  CONNECTION_SUGGESTIONS_SAME_UNIT_VALUE,
} from "@/features/admin/connections/connectionSuggestions.constants";

export function toFilterSelectValue(value: string) {
  return value || CONNECTION_SUGGESTIONS_ALL_VALUE;
}

export function fromFilterSelectValue(value: string) {
  return value === CONNECTION_SUGGESTIONS_ALL_VALUE ? "" : value;
}

export function isSameUnitFilter(value: string) {
  return value === CONNECTION_SUGGESTIONS_SAME_UNIT_VALUE;
}

export function isSameRegionFilter(value: string) {
  return value === CONNECTION_SUGGESTIONS_SAME_REGION_VALUE;
}

export function isSamePeriodFilter(value: string) {
  return value === CONNECTION_SUGGESTIONS_SAME_PERIOD_VALUE;
}

export function hasSameFilter(unitId: string, regionId: string, periodId: string) {
  return (
    isSameUnitFilter(unitId) ||
    isSameRegionFilter(regionId) ||
    isSamePeriodFilter(periodId)
  );
}
