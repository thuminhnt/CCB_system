export type ImportEntityKey =
  | "military-units"
  | "regions"
  | "historical-periods"
  | "community-events"
  | "event-registrations"
  | "historical-events"
  | "historical-figures"
  | "articles";

export type CatalogImportRowResult = {
  rowNumber: number;
  label: string;
  secondaryLabel?: string | null;
  status: string;
  errorCode?: string | null;
  messageKey?: string | null;
};

export type CatalogImportResult = {
  batchId: string;
  totalRows: number;
  successCount: number;
  failedCount: number;
  skippedCount: number;
  rows: CatalogImportRowResult[];
};

export type ImportResultColumn = {
  headerKey: string;
  cell: (row: CatalogImportRowResult) => string;
};
