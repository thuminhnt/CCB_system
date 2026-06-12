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
