import type { ColumnDef } from "@tanstack/react-table";

export type PaginatedResult<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type CrudQuery = {
  search: string;
  page: number;
  pageSize: number;
  statusFilter?: string;
};

export type CrudColumn<T> = ColumnDef<T, unknown>;
