# Lighthouse — route công khai (2026-07-11)

> Đo trên **production preview** (`npm run build` + `npm run preview` tại `http://127.0.0.1:4173`), không đo trên Vite HMR.  
> API vẫn `http://localhost:5112`. File JSON: `tests/e2e/lighthouse-prod-*.json`.

## Kết quả Performance

| Route | Score | LCP (ms) | FCP (ms) | TBT (ms) | CLS |
|-------|-------|----------|----------|----------|-----|
| `/` (home) | **0.32** | 9171 | 6020 | 1530 | 0 |
| `/history` | **0.59** | 7466 | 5877 | 16 | 0 |
| `/news` | **0.59** | 7428 | 5862 | 69 | 0 |

## Nhận xét (đưa vào Ch.4.7 / 4.9)

- Đã có số liệu Lighthouse thật trên bản build; LCP còn cao (>4s) trên máy local — phù hợp ghi **hạn chế hiệu năng FE** và hướng tối ưu (lazy ảnh, giảm bundle `index` ~832 kB).
- Không dùng số đo trên `npm run dev` (điểm rất thấp, không đại diện).
- API vẫn đạt ngưỡng phản hồi tốt (đã đo trong suite API).

## Lệnh đo lại

```powershell
cd CCB_WEB
npm run build
npm run preview -- --host 127.0.0.1 --port 4173

cd ../tests/e2e
npx lighthouse http://127.0.0.1:4173/ --only-categories=performance --output=json --output-path=lighthouse-prod-home.json
```
