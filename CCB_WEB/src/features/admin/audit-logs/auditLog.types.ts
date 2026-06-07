export type AuditLog = {
  id: string;
  userId: string | null;
  userName: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  oldData: string | null;
  newData: string | null;
  ipAddress: string | null;
  createdAt: string;
};
