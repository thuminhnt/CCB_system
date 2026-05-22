# LIST FEATURES - CCB System

Tai lieu nay tach rieng danh sach chuc nang (features) de de doc va tong hop nhanh.

## 1. Shared/Core features

- Auth: register, login, JWT, refresh token
- User profile: view/update profile, change password
- Roles & permissions: admin, veteran, public
- Notification: list, mark read
- Audit log: ghi nhan thay doi quan trong
- Media upload: upload file, media library, gan vao entity
- Pagination + search cho tat ca danh sach

## 2. De tai 1 - Quan ly CCB (Admin)

- CRUD veterans (ho ten, nam sinh, trang thai, thanh tich)
- Service history: unit, region, period, role, time range
- CRUD military_units (co parent)
- CRUD regions (co parent, toa do map)
- CRUD historical_periods
- CRUD community_events
- Event registrations: xem danh sach, cap nhat status
- Veteran connections: duyet ket noi, quan ly trang thai
- Suggest connections theo unit/region/period
- Dashboard thong ke DT1

## 3. De tai 1 - Public

- Veterans list + filter + search
- Veteran detail + service history
- Veterans map (phan bo theo toa do)
- Community events list + detail
- Event register (dang ky tham gia)

## 4. De tai 2 - CMS/Content (Admin)

- CRUD historical_events (landing pages)
- CRUD historical_figures (link veteran neu co)
- CRUD articles + publish/archive
- CRUD tags + assign to article/event
- Related content (articles, historical events)
- Media gan vao event/article
- Dashboard thong ke DT2

## 5. De tai 2 - Public (Lich su so)

- Home: highlight events + latest articles
- History list + filter + timeline
- History detail by slug (landing page)
- News list + filter
- News detail by slug
- Search toan he thong

## 6. Frontend pages (tom tat)

- Auth: /login, /register, /forgot-password
- Admin: /admin/dashboard, /admin/veterans, /admin/units, /admin/regions, /admin/periods,
  /admin/community-events, /admin/connections, /admin/historical-events, /admin/articles,
  /admin/tags, /admin/media, /admin/users, /admin/audit-logs, /admin/notifications
- Public: /, /veterans, /veterans/:id, /veterans/map, /events, /events/:id,
  /history, /history/:slug, /news, /news/:slug, /search, /profile

## 7. Non-functional

- Security: protect personal data, role-based access
- Performance: pagination, caching if needed
- SEO: slug, meta, open graph for public pages
- Responsive: desktop + mobile
- Scalability: data growth, mo rong theo quoc gia
