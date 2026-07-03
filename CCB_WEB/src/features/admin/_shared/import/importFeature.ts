/**
 * Catalog Excel import (units, regions, periods, community-events, event-registrations,
 * historical-events, historical-figures, articles) calls `/api/admin/import/*`.
 *
 * Backend `AdminImportController` chưa tồn tại → nút import sẽ lỗi runtime khi bấm.
 * Ẩn cho tới khi backend sẵn sàng (bật cờ về `true` khi có controller).
 *
 * Lưu ý: import USER/VETERAN dùng luồng riêng (`VeteranImportDialog` + UsersController)
 * và ĐÃ hoạt động — không bị ảnh hưởng bởi cờ này.
 */
export const CATALOG_IMPORT_ENABLED = false;
