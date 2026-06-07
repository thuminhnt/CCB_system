export const CONNECTION_STATUSES = ["pending", "accepted", "rejected"] as const;
export const CONNECTION_TYPES = ["unit", "region", "period"] as const;

export type VeteranConnection = {
  id: string;
  veteranId1: string;
  veteran1Name: string;
  veteranId2: string;
  veteran2Name: string;
  connectionType: string;
  status: string;
  createdAt: string;
};
