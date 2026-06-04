export type ApiErrorDetail = {
  code: string;
  messageKey: string;
  message: string;
  params?: Record<string, unknown> | null;
};

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string | null;
  messageKey?: string | null;
  errors?: string[] | null;
  error?: ApiErrorDetail | null;
  traceId?: string | null;
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};
