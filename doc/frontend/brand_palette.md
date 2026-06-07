# Brand palette — token màu CCB (user / landing)

Nguồn duy nhất: **`CCB_WEB/src/theme/colors.json`** (cùng pipeline §7.1 `RULES_FRONTEND.md`).

Token **`brand*`** dùng cho khu **marketing** (landing, user home, shell user) — **khác** `primary` (xanh admin dashboard).

## Token (`colors.json`)

| Token JSON | CSS var | Tailwind | Hex light (tham chiếu) | Dùng cho |
|------------|---------|----------|------------------------|----------|
| `brandCream` | `--brand-cream` | `bg-brand-cream`, `text-brand-cream` | `#fdf6ec` | Nền cream, chữ trên nền đỏ |
| `brandWarm` | `--brand-warm` | `bg-brand-warm`, … | `#f5e6cc` | Gradient nền ấm |
| `brandRed` | `--brand-red` | `text-brand-red`, … | `#c4302b` | Đỏ thương hiệu, CTA |
| `brandRedDark` | `--brand-red-dark` | … | `#8b1a1a` | Tiêu đề, nền section đỏ |
| `brandGold` | `--brand-gold` | … | `#f4d03f` | Accent vàng, icon trên nền đỏ |
| `brandGoldMuted` | `--brand-gold-muted` | … | `#b8860b` | Eyebrow / divider nhạt |
| `brandBrown` | `--brand-brown` | … | `#3a2a1a` | Body text trên nền cream |
| `brandMaroon` | `--brand-maroon` | … | `#3a1010` | Footer, overlay tối |
| `brandTeal` | `--brand-teal` | … | `#2d8a7f` | Stat accent (teal) |
| `brandBronze` | `--brand-bronze` | … | `#c08552` | Stat accent (bronze) |

Dark theme: cùng key, giá trị điều chỉnh trong `colors.json` → `dark.brand*`.

## Cách dùng

### TSX (ưu tiên)

```tsx
<h1 className="text-brand-red-dark">Tiêu đề</h1>
<Icon className="text-brand-gold" />
<p className="text-brand-brown/70">Mô tả</p>
```

**Không** dùng `text-[#f4d03f]`, `style={{ color: "#…" }}`.

### CSS feature (gradient phức tạp)

- Dùng `var(--brand-red)`, `var(--brand-gold)`, …
- Gradient nhiều stop giữa hai màu brand có thể còn hex trung gian trong file `.css` — khi sửa mới, ưu tiên **2-stop** `from-brand-red to-brand-maroon`.

### Đọc trong TS (chart, canvas)

```ts
import { getThemePalette } from "@/theme/applyThemeColors";
const { brandGold } = getThemePalette("light");
```

## Thêm màu mới

1. Tìm trong codebase: `rg '#[0-9a-fA-F]{6}' CCB_WEB/src/features/{user,public}`
2. Nếu lặp lại ≥2 lần → thêm `brand*` vào **`colors.json`** (`light` + `dark`)
3. Map trong **`src/styles/index.css`**: `--color-brand-ten-moi: var(--brand-ten-moi);`
4. Thay hex cũ bằng class hoặc `var(--brand-ten-moi)`
5. Cập nhật bảng token trong file này

## Phạm vi

| Khu | Token |
|-----|--------|
| Admin CRUD / dashboard | `primary`, `destructive`, `muted`, … |
| Landing + user | `brand*` (+ semantic khi cần) |
| Map / chart (Leaflet, canvas) | `getThemePalette(resolvedTheme)` — xem `vietnamMapUtils.getHeatColor`, `getMapStrokeColor` |

## Liên quan

- `doc/frontend/RULES_FRONTEND.md` §7.1
