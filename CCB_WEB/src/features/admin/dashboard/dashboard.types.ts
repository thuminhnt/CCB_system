export type Dt1DashboardStats = {
  totalVeterans: number;
  activeVeterans: number;
  deceasedVeterans: number;
  totalConnections: number;
  pendingConnections: number;
  totalEvents: number;
  upcomingEvents: number;
  totalRegistrations: number;
  totalMilitaryUnits: number;
  totalRegions: number;
};

export type Dt2DashboardStats = {
  totalHistoricalEvents: number;
  publishedHistoricalEvents: number;
  draftHistoricalEvents: number;
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  totalTags: number;
  totalMediaFiles: number;
  totalHistoricalFigures: number;
  totalViewsHistoricalEvents: number;
  totalViewsArticles: number;
};

export type ProvinceDistributionMetric = "hometown" | "unit" | "events";

export type ProvinceDistributionItem = {
  regionId: string;
  regionName: string;
  coordinates: string | null;
  count: number;
};

export type ProvinceDistribution = {
  metric: ProvinceDistributionMetric;
  items: ProvinceDistributionItem[];
};

export type ActivityTimelineItem = {
  id: string;
  veteranId: string;
  veteranName: string;
  eventId: string;
  eventTitle: string;
  eventLocation: string | null;
  status: string;
  registeredAt: string;
  eventDate: string;
};
