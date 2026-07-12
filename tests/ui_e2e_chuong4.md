# UI E2E — Playwright (cập nhật 2026-07-11)

> **Frontend:** `http://localhost:5173`  
> **API:** `http://localhost:5112`  
> **Specs:** `portal-smoke.spec.ts` + `admin-publish.spec.ts`

## Kết quả mới nhất

| Nhóm | Pass | Fail |
|------|------|------|
| Portal sidebar (9) | 9 | 0 |
| Login user / admin | 2 | 0 |
| Admin tạo+xuất bản HE → `/history/:slug` | 1 | 0 |
| Admin tạo+xuất bản Article → `/news/:slug` | 1 | 0 |
| User bị chặn CMS | 1 | 0 |
| **Tổng E2E** | **14** | **0** |

Checklist đầy đủ: [`CHECKLIST_CHUONG4.md`](CHECKLIST_CHUONG4.md)

```powershell
cd tests/e2e
npx playwright test
```
