# Hoạt hình TV 2D, mốc 2: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Có đủ bộ khởi đầu (6 nhân vật, 5 bối cảnh, động tác ngồi, 7 biểu cảm, người dạng bóng) và một bảng hình để người dùng duyệt.

**Architecture:** Mở rộng `remotion-composer/src/svg/tv/` của mốc 1, không đổi cách một cảnh được viết. Mỗi nhân vật là một `Character` trong `cast/`, mỗi bối cảnh là một component trong `sets/`. Phần vẽ mà nhiều bối cảnh cùng dùng (trời, cây, mưa) tách khỏi `Station.tsx`. Bảng hình là ảnh tĩnh chụp qua `svg_short_renderer`, ghép bằng Pillow.

**Tech Stack:** Remotion 4, React 18, TypeScript, SVG, `node --test`, Python 3.12 + pytest + Pillow.

**Spec:** `docs/superpowers/specs/2026-12-23-hoat-hinh-tv-2d-design.md` (mục 4, 5, 7, 8 và mốc 2 của mục 6)

## Global Constraints

- Không xóa hay sửa bộ 2D cũ. Bộ mới không import từ `rig`, `science`, `story`, `effects`, `captions`, `theme`.
- `remotion-composer` giữ React 18. Không thêm thư viện. Không gọi API trả phí.
- Chuyển động chỉ tính từ `t`. Cấm `@keyframes`, CSS `animation`/`transition`, SMIL, `Date.now()`, `Math.random()`.
- Viền `#2b2320`: 5 px ở nhân vật, 3.5-4 px ở chi tiết nhỏ và nền. Màu phẳng, một sắc bóng nằm bên phải dưới, không đổ màu chuyển trên nhân vật.
- Người lớn cao khoảng 3 đầu, trẻ em khoảng 2.2 đầu. 100% nhân vật gốc.
- Người có thật chỉ vẽ dạng bóng, không vẽ mặt, kèm chữ "minh hoạ".
- Mặt và hành động chính nằm trong x 60-920, y 220-1335. Nền vẽ kín 1080x1920, đủ lớp xa, giữa, gần.
- Hai nhân vật và sân ga của mốc 1 đã được duyệt hình: không đổi dáng, màu hay chi tiết của chúng.
- File `.ts` thuần chỉ `import type` từ nhau.

## Review Focus

1. **Ghế cao hơn chân (trẻ em ngồi ghế người lớn):** chân đung đưa, không kéo dài ra tới sàn. (Task 1)
2. **Trong nhà lúc đêm mưa:** mưa chỉ rơi ngoài cửa sổ, không rơi trong phòng. (Task 3)
3. **Hai cảnh khác ánh sáng trên cùng một trang:** mỗi cảnh giữ màu trời của mình. (Task 3)
4. **Người dạng bóng quay mặt, cười hay nói:** không bao giờ hiện mắt, miệng. (Task 5)
5. **Nhân vật mới đi bộ với bước dài hơn chân:** chân trụ vẫn chạm sàn, không ra `NaN`. (Task 2)

## File Structure

| File | Việc |
|---|---|
| `tv/skeleton.ts`, `tv/Actor.tsx` | Thêm dáng ngồi |
| `tv/face.tsx` | Thêm buồn, giận, sợ |
| `tv/cast/parts.tsx` | Bàn tay và giày dùng chung, tách từ `guard.tsx` |
| `tv/cast/{mom,youth,pupil,granny}.tsx` | 4 nhân vật mới |
| `tv/cast/Silhouette.tsx` | Người dạng bóng và chữ "minh hoạ" |
| `tv/sets/scenery.tsx` | Trời, mây, cây, hoa, mưa trên sàn, tách từ `Station.tsx` |
| `tv/sets/{LivingRoom,Street,Classroom,Countryside}.tsx` | 4 bối cảnh mới |
| `tests/fixtures/tv_library/` | Tập giả chụp cả kho, kèm `board.py` ghép bảng hình |

---

### Task 1: Ngồi và ba biểu cảm mới

**Files:** Modify `tv/skeleton.ts`, `tv/Actor.tsx`, `tv/face.tsx`, `tv/cast/girl.tsx`. Test: `tv/__tests__/skeleton.test.ts`, `tv/__tests__/actor.test.mjs`.

**Interfaces — Produces:**
- `Pose` thêm `sit?: boolean`.
- `sitPose(body: Body, rest: Pose, view: View, seat?: number): Pose`. `seat` là độ cao mặt ghế tính theo đơn vị nhân vật; bỏ trống thì đùi nằm ngang.
- `Character.lap?: { fill: string; shade: string }`: màu đùi khi ngồi, mặc định lấy `leg`.
- `Mood` thêm `"sad" | "angry" | "scared"`; `MOODS: Mood[]` xuất từ `face.tsx`. Nhắm mắt là `blink: true` với bất kỳ `Mood` nào.

- [ ] **Step 1: Test fail** — `skeleton.test.ts`: `sitPose` đặt hông đúng `-seat`; bàn chân ở độ cao đứng khi ghế thấp hơn hoặc bằng ống chân; ghế cao hơn thì `foot.y === -seat + shin` (đung đưa); đùi và ống chân giữ nguyên độ dài ở cả ba độ cao, hai góc nhìn. `actor.test.mjs`: 7 biểu cảm cho 7 hình `Eyes+Brows+Mouth` khác nhau; mọi biểu cảm có `blink: true` thì không còn lòng trắng mắt; miệng `closed` khép ở cả 7.
- [ ] **Step 2: Chạy, thấy fail** — `node --test "remotion-composer/src/svg/tv/__tests__/*.test.*"`
- [ ] **Step 3: Viết code.** Ngồi chính diện: thân vẽ trước, đầu gối hướng về người xem vẽ đè lên thân. Ngồi thì hơi thở chỉ còn một nửa để hông không lún vào ghế.
- [ ] **Step 4: Test pass.** Expected: `fail 0`.
- [ ] **Step 5: Commit** `feat(svg-tv): add sitting and three moods`

### Task 2: Bốn nhân vật mới

**Files:** Create `tv/cast/{parts,mom,youth,pupil,granny}.tsx`. Modify `tv/cast/guard.tsx` (dùng `parts`). Test: `tv/__tests__/cast.test.mjs`. Create `tests/fixtures/tv_library/{timeline.json,scenes.tsx}` với trang `c_<tên>` cho 6 nhân vật.

**Interfaces — Consumes:** `Character`, `sitPose`, `MOODS`. **Produces:** `mom`, `youth`, `pupil`, `granny: Character`; `Cane: React.FC` (cầm ở tay R); `Palm`, `shoe(fill, shade, k?)`.

- **Mẹ:** tóc búi thấp, áo màu san hô, quần xanh ngọc. **Chàng thanh niên:** tóc dựng, áo khoác xanh lá có mũ, quần jean. **Cậu học sinh:** tóc ngắn, sơ mi trắng, khăn quàng đỏ, ba lô, quần xanh đậm. **Bà cụ:** tóc bạc búi, kính tròn, áo bà ba tím, quần đen, lưng hơi còng, chống gậy.

- [ ] **Step 1: Test fail** — `cast.test.mjs`, cho cả 6 nhân vật: vẽ ra ở 2 góc × 7 biểu cảm × đứng/ngồi không có `NaN`/`undefined`; `seed` khác nhau từng đôi; bàn tay ở dáng nghỉ nằm trong tầm tay; đi với `stride: 200` thì mọi khung có ít nhất một chân `y === 0` và khớp hông tới cổ chân không dài quá `thigh + shin`; markup của ông gác ghi không đổi so với trước khi tách `parts`.
- [ ] **Step 2: Chạy, thấy fail.**
- [ ] **Step 3: Vẽ 4 nhân vật và trang `c_*`** (đứng, nghiêng, ngồi hai góc, 7 mặt).
- [ ] **Step 4: Chụp `c_*`, mở ra xem** cạnh ảnh mẫu đã duyệt, sửa tới khi không thô hơn hai nhân vật cũ.
- [ ] **Step 5: Test pass, commit** `feat(svg-tv): add mother, young man, pupil and grandmother`

### Task 3: Phần cảnh dùng chung, phòng khách và lớp học

**Files:** Create `tv/sets/{scenery,LivingRoom,Classroom}.tsx`. Modify `tv/sets/Station.tsx`, `tv/Shot.tsx`, `tv/light.tsx`. Test: `tv/__tests__/sets.test.mjs`.

**Interfaces — Produces:**
- `Place = React.FC<{ cam: Cam; t: number }> & { indoor?: boolean }`. `indoor` thì `Shot` không vẽ mưa lên ống kính.
- `LivingRoom`, `LIVING_GLOWS`, `SOFA: { x: [number, number]; y: number; seat: number }` (seat tính theo px cảnh), `TeaTable`.
- `Classroom`, `CLASS_GLOWS`, `SchoolDesk: React.FC<{ x: number; y?: number }>` vẽ trước mặt nhân vật, `CHAIR_SEAT: number`.

- [ ] **Step 1: Test fail** — mọi bối cảnh × 3 ánh sáng: không `NaN`; mọi `url(#id)` trỏ tới đúng một `id` khi hai ánh sáng nằm chung trang; bối cảnh trong nhà lúc đêm mưa không có mưa của `Lens`; ảnh của `Station` không đổi sau khi tách `scenery`.
- [ ] **Step 2: Chạy, thấy fail.**
- [ ] **Step 3: Viết code.** Phòng khách: cửa sổ, rèm, sofa, tranh, đèn cây, tủ, thảm, bàn trà. Lớp học: bảng đen, cửa sổ, bàn giáo viên, kệ sách, tranh dán, hai dãy bàn. Không vẽ bản đồ, cờ hay chân dung lãnh đạo.
- [ ] **Step 4: Chụp 6 ảnh, có nhân vật ngồi, xem và sửa.**
- [ ] **Step 5: Test pass, commit** `feat(svg-tv): add living room and classroom`

### Task 4: Đường phố và đồng quê

**Files:** Create `tv/sets/{Street,Countryside}.tsx`. Test: thêm hai bối cảnh vào `sets.test.mjs`.

**Interfaces — Consumes:** `Place`, `scenery`. **Produces:** `Street`, `STREET_GLOWS`, `Countryside`, `COUNTRY_GLOWS`.

- [ ] **Step 1: Thêm vào danh sách test, thấy fail.**
- [ ] **Step 2: Viết code.** Đường phố: nhà ống có ban công, tiệm có mái hiên và bảng hiệu tên bịa, cột điện nhiều dây, xe máy dựng, vỉa hè, lòng đường. Đồng quê: núi xa, ruộng lúa nhiều thửa, nhà mái ngói, hàng dừa và bụi tre, đống rơm, con trâu, đường đất.
- [ ] **Step 3: Chụp 6 ảnh, xem và sửa.**
- [ ] **Step 4: Test pass, commit** `feat(svg-tv): add street and countryside`

### Task 5: Người dạng bóng

**Files:** Create `tv/cast/Silhouette.tsx`. Modify `tv/ink.tsx` (`InkContext`). Test: `cast.test.mjs`.

**Interfaces — Produces:** `Silhouette: React.FC<{ who: "man" | "woman" | "child" } & Omit<ActorProps, "who" | "face">>`; `IllustrationTag: React.FC<{ text?: string }>`, mặc định "minh hoạ", nằm trên vùng phụ đề.

- [ ] **Step 1: Test fail** — markup của cả 3 kiểu × 2 góc × đứng/ngồi chỉ có đúng một màu tô (không tính bóng dưới chân), không có mắt, miệng; `IllustrationTag` có chữ "minh hoạ" và nằm trong y 220-1335.
- [ ] **Step 2: Chạy, thấy fail. Step 3: Viết code. Step 4: Test pass.**
- [ ] **Step 5: Commit** `feat(svg-tv): add faceless silhouettes for true stories`

### Task 6: Bảng hình

**Files:** Create `tests/fixtures/tv_library/board.py`. Modify `tests/test_e2e_tv_kit.py`.

- [ ] **Step 1:** Thêm `tv_library` vào test chụp ảnh, chia nhóm `c_`, `living_`, `class_`, `street_`, `country_`.
- [ ] **Step 2:** `board.py` xuất `output/bo-hinh-tv/nhan-vat.png` (6 nhân vật, 7 biểu cảm, ngồi, 3 dạng bóng) và `output/bo-hinh-tv/boi-canh.png` (5 bối cảnh × 3 ánh sáng), có nhãn tiếng Việt.
- [ ] **Step 3:** Render lại `dem-mua.mp4`. Expected: vẫn dưới 6 phút cho 60 giây.
- [ ] **Step 4:** Chạy mọi test node và pytest liên quan. Expected: `fail 0`, pytest pass hết. Hai file `test_svg_short_renderer.py` và `test_e2e_svg_short_smoke.py` chạy riêng, vì chúng kiểm tra không còn thư mục tạm nào.
- [ ] **Step 5: Commit** `feat(svg-tv): add library board`

**Dừng ở đây cho người dùng duyệt bảng hình.** Không xóa bộ cũ, không nối vào quy trình ở mốc này.
