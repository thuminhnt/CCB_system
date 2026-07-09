import type { ColumnDef } from "@tanstack/react-table";
import type { ReactNode } from "react";
import { BulkActionBar, type BulkAction } from "./BulkActionBar";
import { DataTable } from "./DataTable";
import { LoadingState } from "./LoadingState";
import { PageHeader } from "./PageHeader";
import { PaginationControls } from "./PaginationControls";
import { TableToolbar, type FilterOption } from "./TableToolbar";
import type { PaginatedResult } from "./types";
import { Card, CardContent } from "@/ui/card";
import { TooltipProvider } from "@/ui/tooltip";
import type { AdminListQuery } from "@/features/admin/_shared/crud/useAdminList";

export type AdminListController<T> = {
  query: AdminListQuery;
  data: PaginatedResult<T>;
  loading: boolean;
  setSearch: (search: string) => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setStatusFilter: (statusFilter: string) => void;
  setRoleFilter?: (roleFilter: string) => void;
  refresh: () => void | Promise<void>;
};

export type AdminListRenderProps<T> = {
  data: T[];
  emptyTitle: string;
  emptyDescription: string;
};

type AdminListPageShellProps<T> = {
  title: string;
  /** Mô tả ngắn dưới tiêu đề trang (PageHeader). */
  description?: string;
  createLabel?: string;
  onCreate?: () => void;
  headerActions?: ReactNode;
  searchPlaceholder: string;
  list: AdminListController<T>;
  columns?: ColumnDef<T, unknown>[];
  /** Thay bảng bằng danh sách thẻ / layout tuỳ biến (vd. kết nối CCB). */
  renderList?: (props: AdminListRenderProps<T>) => ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  filterOptions?: FilterOption[];
  statusFilterLabel?: string;
  roleFilterOptions?: FilterOption[];
  roleFilterLabel?: string;
  loadingColumns?: number;
  /** Cùng hàng với ô search trong TableToolbar. */
  toolbarInlineExtra?: ReactNode;
  /** Dưới toolbar — vd. upload media. */
  toolbarExtra?: ReactNode;
  /** Ẩn ô search khi API không hỗ trợ full-text (vd. audit logs). */
  hideSearch?: boolean;
  /** Ẩn phân trang khi danh sách hiển thị toàn bộ (vd. thư viện media nhóm theo giai đoạn). */
  hidePagination?: boolean;
  bulkActions?: BulkAction[];
  selectedCount?: number;
  onClearSelection?: () => void;
  selectedIds?: Set<string>;
  onToggleRow?: (id: string) => void;
  onToggleAll?: (ids: string[], selected: boolean) => void;
  getRowId?: (row: T) => string;
  children?: ReactNode;
};

export function AdminListPageShell<T>({
  title,
  description,
  createLabel,
  onCreate,
  headerActions,
  searchPlaceholder,
  list,
  columns,
  renderList,
  emptyTitle,
  emptyDescription,
  filterOptions,
  statusFilterLabel,
  roleFilterOptions,
  roleFilterLabel,
  loadingColumns = 5,
  toolbarInlineExtra,
  toolbarExtra,
  hideSearch,
  hidePagination,
  bulkActions,
  selectedCount = 0,
  onClearSelection,
  selectedIds,
  onToggleRow,
  onToggleAll,
  getRowId,
  children,
}: AdminListPageShellProps<T>) {
  return (
    <TooltipProvider>
      <div className="flex flex-col gap-6">
        <PageHeader
          title={title}
          description={description}
          onCreate={onCreate}
          createLabel={createLabel}
          headerActions={headerActions}
        />

        <Card>
          <CardContent className="flex flex-col gap-4 pt-6">
            <TableToolbar
              search={list.query.search}
              onSearchChange={list.setSearch}
              searchPlaceholder={searchPlaceholder}
              onRefresh={() => void list.refresh()}
              isRefreshing={list.loading}
              filterValue={list.query.statusFilter}
              onFilterChange={list.setStatusFilter}
              filterOptions={filterOptions}
              filterLabel={statusFilterLabel}
              secondaryFilterValue={list.query.roleFilter}
              onSecondaryFilterChange={list.setRoleFilter}
              secondaryFilterOptions={roleFilterOptions}
              secondaryFilterLabel={roleFilterLabel}
              toolbarInlineExtra={toolbarInlineExtra}
              hideSearch={hideSearch}
            />

            {toolbarExtra}

            {bulkActions && selectedCount > 0 && onClearSelection ? (
              <BulkActionBar
                selectedCount={selectedCount}
                actions={bulkActions}
                onClear={onClearSelection}
              />
            ) : null}

            {list.loading ? (
              <LoadingState columns={loadingColumns} />
            ) : renderList ? (
              renderList({
                data: list.data.data,
                emptyTitle,
                emptyDescription,
              })
            ) : (
              <DataTable
                columns={columns ?? []}
                data={list.data.data}
                emptyTitle={emptyTitle}
                emptyDescription={emptyDescription}
                selectedIds={selectedIds}
                onToggleRow={onToggleRow}
                onToggleAll={onToggleAll}
                getRowId={getRowId}
              />
            )}

            {!hidePagination ? (
              <PaginationControls
                page={list.data.page}
                pageSize={list.data.pageSize}
                total={list.data.total}
                totalPages={list.data.totalPages}
                onPageChange={list.setPage}
                onPageSizeChange={list.setPageSize}
              />
            ) : null}
          </CardContent>
        </Card>

        {children}
      </div>
    </TooltipProvider>
  );
}
