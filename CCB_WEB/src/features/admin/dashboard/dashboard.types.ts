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

export type SelectedProvince = {
  regionId: string;
  regionName: string;
};

export type ProvinceDetailServiceRecord = {
  id: string;
  unitName: string | null;
  regionName: string | null;
  periodName: string | null;
  startYear: number;
  endYear: number | null;
  roleTitle: string | null;
};

export type ProvinceDetailVeteran = {
  id: string;
  fullName: string;
  hometown: string | null;
  status: string;
  email: string | null;
  serviceRecords: ProvinceDetailServiceRecord[];
};

export type ProvinceDetailEvent = {
  id: string;
  title: string;
  status: string;
  eventDate: string;
  location: string | null;
  regionName: string | null;
  eventType: string;
  currentParticipants: number;
};

export type ProvinceDetailUnitOption = {
  id: string;
  name: string;
};

export type ProvinceDetail = {
  metric: ProvinceDistributionMetric;
  regionId: string;
  regionName: string;
  total: number;
  page: number;
  pageSize: number;
  veterans: ProvinceDetailVeteran[];
  events: ProvinceDetailEvent[];
  availableUnits: ProvinceDetailUnitOption[];
};

export type ProvinceDetailQuery = {
  metric: ProvinceDistributionMetric;
  regionId: string;
  page?: number;
  pageSize?: number;
  search?: string;
  unitId?: string;
  status?: string;
  eventDate?: string;
};
