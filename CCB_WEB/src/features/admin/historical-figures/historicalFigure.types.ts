export type HistoricalFigure = {
  id: string;
  historicalEventId: string;
  eventTitle?: string | null;
  eventSlug?: string | null;
  veteranId?: string | null;
  veteranName?: string | null;
  name: string;
  biography?: string | null;
  roleInEvent?: string | null;
  imageUrl?: string | null;
  createdAt: string;
};
