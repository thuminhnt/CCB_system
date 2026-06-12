export type HistoricalEvent = {
  id: string;
  periodId?: string | null;
  periodName?: string | null;
  regionId?: string | null;
  regionName?: string | null;
  title: string;
  slug: string;
  overview?: string | null;
  historicalContext?: string | null;
  keyDevelopments?: string | null;
  imageUrl?: string | null;
  yearStart: number;
  yearEnd?: number | null;
  status: string;
  viewCount: number;
  tags: string[];
  createdAt: string;
  updatedAt?: string | null;
};

export const HISTORICAL_EVENT_STATUSES = ["draft", "published"] as const;
