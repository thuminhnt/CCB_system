# `/story` — Redesign theo Noomo *The Power of Storytelling*

> **Site gốc:** [storytelling.noomoagency.com](https://storytelling.noomoagency.com/)  
> **Awwwards SOTD:** [The Power of Storytelling](https://www.awwwards.com/sites/the-power-of-storytelling) (Jun 2026, 7.87/10)  
> **Insight Noomo:** [The Power of Digital Storytelling](https://noomoagency.com/insights/the-power-of-digital-storytelling)

---

## Kết luận ngắn (đọc trước)

**Batch 1 hiện tại không thể giống Noomo** vì Noomo không phải “trang đọc chapter + ảnh + pin GSAP”.  
Đó là **một journey WebGL/Three.js**: chim Phoenix 3D kính + **scroll scrub camera** qua **5 phòng** (case study), text rất ít, craft là hero.

CCB cần **đổi hướng kiến trúc**, không chỉ polish CSS/motion.

| | Noomo (SOTD) | `/story` Batch 1 |
|---|--------------|------------------|
| **Trục trải nghiệm** | Scroll → camera 3D / chim bay | Scroll → pin section + panel chữ |
| **Hero** | Shader + Phoenix 3D + “Tap to explore” | Typography split + lead paragraph |
| **Màu** | `#E5DDF9` + `#020612` (lavender / đen xanh) | `--story-*` crimson/gold sepia |
| **Chữ trên màn** | Rất ít — story = thấy & cảm | Nhiều: title, subtitle, body, quote |
| **Media** | 3D baked (Blender) + shader | PNG archive + map SVG + reel |
| **Tương tác** | Chuột → shader; tap → vào journey | Chỉ scroll |
| **Công nghệ** | Three.js + GSAP ScrollTrigger + Nuxt | React + GSAP pin + Lenis |
| **Thời gian on-site** | ~2 phút (Labs tương tự) | ~30s đọc rồi thoát |

---

## Noomo storytelling site — phân rã (từ Awwwards + landing)

### Landing ([storytelling.noomoagency.com](https://storytelling.noomoagency.com/))

```
The power          ← h2 nhỏ, split line
of digital
# storytelling     ← h1 kinetic, scale lớn

Tap to explore     ← CTA tương tác (unlock journey)
Reimagine Phoenix  ← sub-brand case

Scroll to explore  ← cue
[bird visual]      ← Phoenix / shader hero
```

### Elements được Awwwards highlight

| Element | Ý nghĩa UX |
|---------|------------|
| **Hero shader animation** | Full viewport, không “card” |
| **3D glass phoenix** | Mascot / narrative guide |
| **3D scroll** | **Scroll = timeline 3D**, không autoplay |
| **Bird fly-through** | Camera follow qua không gian |
| **5 rooms / hallway** | Mỗi phòng = 1 case (client story) |
| **Phoenix customisation** | Play / personalisation |
| **Mouse interaction shader** | Micro-interaction liên tục |
| **Page transition** | Loader → hero → journey mượt |
| **Contact — reflection in water** | Shader tiếp nối narrative |

### Stack (Noomo công bố)

- **Three.js** — scene, baked animation từ Blender  
- **GSAP ScrollTrigger** — scrub scroll ↔ timeline 3D / camera  
- **Shaders** — glass, water, hero  
- **Nuxt 3** — site shell  
- Không React Three Fiber (Labs case — flexibility)

### Nguyên tắc narrative (Noomo)

> *“For websites, a story is what you see, feel, and interact with — not what you read.”*  
> — [Digital Storytelling guide](https://noomoagency.com/insights/the-power-of-digital-storytelling)

- Mỗi animation **phục vụ narrative** — không trang trí  
- **Scroll scrub** thay autoplay  
- **Ít chữ**, nhiều craft  
- Discovery workshop → **1 metaphor** (Phoenix / jellyfish / line…) xuyên suốt  

---

## Áp dụng cho CCB: “Dòng chảy lịch sử 1890–1975”

### Metaphor đề xuất (thay Phoenix)

| Option | Mascot / guide | Phù hợp CCB |
|--------|----------------|-------------|
| **A — Timeline dòng sông** | Scroll = dòng chảy, 5 mốc là “đảo” full screen | Không cần 3D phức tạp; video/illustration scrub |
| **B — Lá cờ / ngọn hải đăng** | Ánh sáng di chuyển theo scroll qua 5 era | 2.5D + shader nhẹ |
| **C — Chim / tàu (Noomo-like)** | 3D guide bay qua 5 phòng lịch sử | Gần Noomo nhất, tốn nhất |
| **D — Cuộn giấy mở dần** | Parallax scroll horizontal `containerAnimation` | Editorial, không WebGL |

**Khuyến nghị cho CCB (realistic):** **Option A hoặc D** trước; Option C chỉ khi có budget 3D + thời gian.

**Spine 7 sections (scrollytelling 2026-06):**

| # | Năm | Mood | Đồ họa Three.js |
|---|-----|------|-----------------|
| Intro | — | void | Dòng sông ánh sáng (particles) |
| 1 | 1890 | sepia | Làng Sen — nhà, sen, tre |
| 2 | 1911 | sea | Sóng + tàu |
| 3 | 1945 | revolution | Sao vàng + tia đỏ |
| 4 | 1954 | battle | Núi + ripple + rung GSAP |
| 5 | 1972 | nightwar | Đèn pha + vệt tên lửa |
| 6 | 1975 | victory | Xe tăng + bình minh |

**Stack:** Lenis (`UserShellLayout`) + GSAP ScrollTrigger (1 timeline, snap 7) + Three.js (`storyJourneyThree.ts`).

**Chưa có (cần asset riêng):** audio ambient, Tuyên ngôn audio.

### Cinemagraph slots (video)

Drop muted loop MP4 (optional WebM) vào `CCB_WEB/public/story/video/` — code tự load; thiếu file → giữ đồ họa procedural.

| File | Era | Gợi ý nội dung |
|------|-----|----------------|
| `1890-lang-sen.mp4` | 1890 | Đồng quê, sen lay |
| `1911-nha-rong.mp4` | 1911 | Sóng + khói tàu |
| `1945-ba-dinh.mp4` | 1945 | Cờ tung bay |
| `1954-dien-bien-phu.mp4` | 1954 | Khói chiến trường |
| `1972-hanoi-sky.mp4` | 1972 | Đèn pha / vệt sáng |
| `1975-reunification.mp4` | 1975 | Xe tăng + flare |

Contract: `storyVideoAssets.ts` · DOM: `StoryRoomVideo.tsx` · Three.js: `storyVideoThree.ts` (VideoTexture plane, play theo scroll focus).

---

## Kiến trúc code (sau Phase 5)

```
features/user/story/
├── StoryPage.tsx                 # Orchestrator
├── StoryLoader.tsx               # Entry 1.2s
├── StoryMobileEntryGate.tsx      # Mobile warning (direct /story)
├── StoryJourneySection.tsx       # Pinned intro + 4 beats
├── StoryJourneyCanvas.tsx        # React wrapper (dynamic import Three)
├── storyJourneyThree.ts          # Three.js engine + dispose
├── useStoryScrollTimeline.ts     # Master GSAP timeline + snap
├── useStoryPhase1Motion.ts       # reduced-motion fallback
├── useStoryPageExitCleanup.ts    # Route leave cleanup
├── useStoryDeviceProfile.ts      # Mobile / shader profile
├── storyDeviceProfile.ts
├── storyRoomDefs.ts              # 4 era spine
├── storyAssets.ts                # Photo paths
├── storyContent.ts               # Epilogue links
├── StoryEpilogueSection.tsx
├── StoryPageChrome.tsx
├── StoryCtaButton.tsx + StoryMobileWarningModal.tsx
└── story.css
```

**Đã xóa (legacy Batch 1):** pin-per-chapter, battle reel, map SVG, `useStoryNoomoMotion`, illustration components.

---

## Lộ trình revised (checklist)

### Phase 0 — Research ✅

- [x] Fetch landing + Awwwards SOTD + Noomo articles  
- [x] Ghi gap analysis (file này)  
- [x] Metaphor **B (ánh sáng / light beam)** + WebGL nhẹ (canvas shader, không Three.js)  

### Phase 1 — **Rollback hướng sai** (Batch 1 hiện tại)

- [x] Giữ immersive shell (`UserShellLayout`)  
- [x] Rút text on-screen 70% (chỉ headline + 1 hook)  
- [x] Full-bleed media mỗi scene — **không** grid 2 cột  
- [x] Palette: nền `#020612`-like + accent `--story-gold` (bỏ sepia filter)  
- [x] Loader đen 1.2s + “Cuộn để khám phá”  

**Acceptance:** Nhìn như **editorial fullscreen**, chưa cần 3D.

### Phase 2 — **Scroll timeline liên tục** (gần “3D scroll” nhất không WebGL)

- [x] **Một** `gsap.timeline()` + ScrollTrigger `scrub: 1` toàn page  
- [x] Crossfade 5 ảnh/video era (không pin 6 lần)  
- [x] Text overlay fade theo `timeline labels` (1911, 1945…)  
- [x] `ScrollTrigger.snap` → 5 điểm dừng (cảm giác “phòng”)  
- [x] Preload hero + lazy preload các ảnh còn lại (PNG; WebP khi có asset)  

**Acceptance:** Scroll cảm giác **một câu chuyện liền mạch**, không “6 trang wiki”.

### Phase 3 — **Three.js journey** ✅ (2026-06-14)

- [x] `storyRoomGraphics.ts` — đồ họa procedural 4 era (không PNG)  
- [x] Hiệu ứng riêng: sóng shader / sao+tia / núi+ripple / cầu+cờ  
- [x] Fog đổi màu theo era · FOV pulse · mouse parallax  
- [x] `StoryRoomGraphic.tsx` — CSS fallback khi không Three.js  

### Phase 4 — **Full Noomo parity** (backlog)

- [ ] Blender baked camera path  
- [ ] 3D guide (Phoenix-equivalent)  
- [ ] 5 room environment + tap-to-explore  
- [ ] Audio design (ambient)  

### Phase 5 — QA

- [x] ScrollTrigger cleanup khi rời `/story` (`useStoryPageExitCleanup` + `useGSAP` scope revert + WebGL `loseContext`)  
- [x] Mobile: snap (duration rút) + tắt shader; modal cảnh báo khi vào `/story` trực tiếp (`StoryMobileEntryGate`)  
- [x] Lighthouse / memory WebGL: RAF on-demand + grain throttle + `maxDpr` mobile + dispose textures/program  

### Post-sprint — dọn legacy ✅

- [x] Xóa component/hook Batch 1 không còn import  
- [x] `useStoryContent` chỉ `rooms` + epilogue + ui  
- [x] `story.css` bỏ markup legacy; giữ caption typo  
- [x] `StoryCtaButton` dùng `storyDeviceProfile` + session ack  
- [x] Cập nhật `user_data_coverage_audit.md` §3.9  

**Test tay (Phase 5):**

1. Desktop `/story` → scroll journey → rời trang → vào lại: không pin/ScrollTrigger cũ, không tăng listener.
2. Mobile / DevTools ≤1023px: modal cảnh báo khi vào trực tiếp; shader tắt; snap vẫn hoạt động.
3. DevTools Performance: rời `/story` → WebGL context released; tab idle không RAF liên tục (chỉ grain ~12fps khi shader bật).

---

## Quy tắc motion (sau research)

1. **Ưu tiên 1 timeline** toàn trang — không 6 pin độc lập.  
2. Scroll = **progress 0→1** map tới era — giống Noomo “3D scroll”.  
3. Text **overlay** fade in/out theo label — không panel scroll nội bộ.  
4. Lenis + `LenisScrollTriggerBridge` (đã có).  
5. Mọi effect phải trả lời: *“era này cảm giác gì?”* — không trang trí.

---

## File liên quan hiện tại

| File | Trạng thái |
|------|------------|
| `StoryPage.tsx` | ✅ Three.js journey + GSAP timeline + QA |
| `storyJourneyThree.ts` | ✅ 3D corridor + camera path |
| `StoryJourneyCanvas.tsx` | ✅ Dynamic import wrapper |
| `StoryJourneySection.tsx` | ✅ Intro + 4 beats + canvas |
| `useStoryScrollTimeline.ts` | ✅ Master timeline + snap + `uProgress` |
| `useStoryPageExitCleanup.ts` | ✅ Route leave cleanup |
| `StoryMobileEntryGate.tsx` | ✅ Mobile warning on direct `/story` |
| `storyDeviceProfile.ts` | ✅ `useThree` + quality profile |
| `doc/frontend/user/story_noomo_redesign.md` | ✅ Doc này |
| `user_data_coverage_audit.md` § `/story` | ✅ Cập nhật Phase 5 |

---

## Tiếp theo (tùy chọn)

- **Phase 4 backlog** — Blender camera, Phoenix guide, tap-to-explore, audio  
- **WebP** — chuyển `public/story/*.png` → `.webp` khi có pipeline asset  
- **Manual QA** — checklist test tay Phase 5 bên dưới  
