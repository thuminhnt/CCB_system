export type ServiceHistory = {
  id: string;
  veteranId: string;
  unitId?: string | null;
  unitName?: string | null;
  regionId?: string | null;
  regionName?: string | null;
  periodId?: string | null;
  periodName?: string | null;
  startYear: number;
  endYear?: number | null;
  roleTitle?: string | null;
  note?: string | null;
};
