export type VeteranServiceSummary = {
  unitsLabel?: string | null;
  regionsLabel?: string | null;
  periodsLabel?: string | null;
};

export type Veteran = {
  id: string;
  userId?: string | null;
  fullName: string;
  birthYear?: number | null;
  deathYear?: number | null;
  hometown?: string | null;
  achievements?: string | null;
  status: string;
  avatarUrl?: string | null;
  email?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  serviceSummary?: VeteranServiceSummary | null;
};

export type VeteranMatchField = "unit" | "region" | "period" | "hometown";

/** Veteran gợi ý kết nối tự động, kèm điểm khớp và các trường trùng khớp. */
export type VeteranSuggestion = Veteran & {
  matchScore?: number;
  matchedFields?: VeteranMatchField[];
};

export const VETERAN_STATUSES = ["active", "deceased", "unknown"] as const;
export type VeteranStatus = (typeof VETERAN_STATUSES)[number];

export type VeteranMapRegion = {
  regionId: string;
  regionName: string;
  coordinates?: string | null;
};

export type VeteranMapMarker = {
  id: string;
  fullName: string;
  hometown?: string | null;
  status: string;
  regions: VeteranMapRegion[];
};
