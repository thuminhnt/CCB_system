export type HistoricalFigure = {
  id: string;
  historicalEventId: string;
  veteranId?: string | null;
  veteranName?: string | null;
  name: string;
  biography?: string | null;
  roleInEvent?: string | null;
  createdAt: string;
};
