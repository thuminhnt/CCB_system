export const VETERANS_LIST_ALL_VALUE = "__all__";
export const VETERANS_LIST_PAGE_SIZE = 24;

export const VETERANS_STATUS_FILTER_VALUES = ["active", "deceased"] as const;
export type VeteransStatusFilter = (typeof VETERANS_STATUS_FILTER_VALUES)[number];

export type VeteransView = "list" | "map";
