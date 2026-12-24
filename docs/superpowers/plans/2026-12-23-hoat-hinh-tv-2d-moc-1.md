# Hoạt hình TV 2D, mốc 1: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Một đoạn khoảng 10 giây ở sân ga (cô bé đi vào, ông gác ghi giơ đèn và nói, cận mặt cô bé), render ra 3 MP4 với 3 kiểu ánh sáng, để người dùng quyết định có làm tiếp mốc 2 hay không.

**Architecture:** Bộ mới nằm trong `remotion-composer/src/svg/tv/`. Phần tính toán là các file `.ts` thuần, test bằng `node --test`. Phần vẽ là component React trả về SVG. Dáng người ghi bằng vị trí bàn tay và bàn chân; khuỷu và gối do máy tính ra. Tập phim chạy qua `SvgShortHost` và `svg_short_renderer` đang có, không sửa hai phần này.

**Tech Stack:** Remotion 4, React 18, TypeScript, SVG, Node 24 (`node --test` đọc thẳng `.ts`), Python 3.12 + pytest, VoiceStudio, faster-whisper.

**Spec:** `docs/superpowers/specs/2026-12-23-hoat-hinh-tv-2d-design.md` (mục 4, 5, 7, 8 và mốc 1 của mục 6)

## Global Constraints

- Không xóa hay sửa bộ 2D cũ ở mốc này. Bộ mới không import gì từ `rig`, `science`, `story`, `effects`, `captions`, `theme`.
- `remotion-composer` giữ React 18. Không thêm thư viện.
- Chuyển động chỉ tính từ `t` hoặc số khung hình. Cấm `@keyframes`, CSS `animation`/`transition`, SMIL, `Date.now()`, `Math.random()`.
- Viền `#2b2320`: 5 px ở nhân vật, 3.5-4 px ở chi tiết nhỏ và nền.
- Mỗi mảng một màu phẳng và đúng một sắc bóng, nằm bên phải dưới. Không đổ màu chuyển trên nhân vật.
- Mặt và hành động chính nằm trong x 60-920, y 220-1335. Nền vẽ kín 1080x1920.
- Một cảnh chỉ một người nói. Mốc này chỉ ông gác ghi có tiếng, giọng `Quang-Toan`.
- Không giống nhân vật có sẵn nào. Không gọi API trả phí.
- Mục tiêu render: tối đa 6 phút cho video 60 giây.
- File `.ts` thuần không import giá trị từ nhau (chỉ `import type`), vì Node cần đuôi `.ts` còn dự án thì không.
- Đường nét và màu lấy từ bản nháp `.superpowers/brainstorm/1965-1797968338/src/tv2d.py` (hàm `guard`, `girl`, `back`, mảng `TH`). Không lấy phần CSS chuyển động.

## Review Focus

1. **Đích cầm nắm ngoài tầm tay:** tay duỗi thẳng về phía đó, không ra `NaN`, không đứt khớp. (Task 1)
2. **Quãng đi rất ngắn hoặc bằng 0:** nhân vật đứng yên đúng chỗ, không `NaN`. (Task 1)
3. **Từ có độ dài 0 hoặc hai từ sát nhau:** miệng không kẹt ở trạng thái mở. (Task 2)
4. **Cận mặt người đứng sát mép:** không lộ vùng trống ngoài khung. (Task 2)
5. **Hai nhân vật cùng loại trong một cảnh:** bóng của người này không cắt nhầm vào người kia do trùng mã SVG. (Task 3)

## File Structure

| File | Việc |
|---|---|
| `tv/skeleton.ts` | Kiểu `Pose`, tính khớp, trộn hai dáng |
| `tv/motion.ts` | Đi, thở, quay người, chớp mắt |
| `tv/talk.ts` | Khẩu hình theo mốc từng từ |
| `tv/camera.ts` | Ba cỡ cảnh, độ lệch từng lớp nền |
| `tv/ink.tsx` | Vẽ mảng có bóng và viền |
| `tv/face.tsx` | Mắt, mày, má, miệng |
| `tv/Actor.tsx` | Ghép nhân vật từ khung xương |
| `tv/cast/guard.tsx`, `tv/cast/girl.tsx` | Hai nhân vật |
| `tv/sets/Station.tsx` | Sân ga |
| `tv/light.tsx` | Ba kiểu ánh sáng |
| `tv/Shot.tsx` | Khung một cảnh: máy quay + ánh sáng |
| `tests/fixtures/tv_model_sheet/` | Tập giả để soi nhân vật |
| `tests/fixtures/tv_station/` | Tập demo ở ga |
| `tests/test_e2e_tv_kit.py` | Chạy thật hai tập trên qua `svg_short_renderer` |

---

### Task 1: Khung xương và bước đi

**Files:**
- Create: `remotion-composer/src/svg/tv/skeleton.ts`, `remotion-composer/src/svg/tv/motion.ts`
- Test: `remotion-composer/src/svg/tv/__tests__/skeleton.test.ts`, `remotion-composer/src/svg/tv/__tests__/walk.test.ts`

**Interfaces:**
- Produces (`skeleton.ts`), toạ độ riêng của nhân vật: gốc giữa hai chân trên sàn, y hướng xuống:

```ts
export type Pt = { x: number; y: number };
export type Body = { hipX: number; hipY: number; shoulderX: number; shoulderY: number; neckY: number;
  upperArm: number; foreArm: number; thigh: number; shin: number; scale: number };
export type Pose = { y: number; lean: number; head: number; handL: Pt; handR: Pt; footL: Pt; footR: Pt };
export type Limb = { root: Pt; joint: Pt; end: Pt };
export type Joints = { armL: Limb; armR: Limb; legL: Limb; legR: Limb };
export function limb(root: Pt, target: Pt, l1: number, l2: number, bend: 1 | -1): Limb;
export function solve(body: Body, pose: Pose, view: "front" | "side"): Joints;
export function mixPose(a: Pose, b: Pose, k: number): Pose;
export function toLocal(p: Pt, at: { x: number; y: number; scale: number; flip: boolean }): Pt;
```

- Produces (`motion.ts`):

```ts
export type Walk = { x: number; footL: Pt; footR: Pt; bob: number; done: boolean };
export function walkAt(t: number, w: { from: number; to: number; start: number; end: number; stride: number; scale: number; flip: boolean }): Walk;
export function breathe(t: number, seed?: number): number; // -3..3 px
```

`handL`/`footL` là bên trái **màn hình** khi nhìn chính diện. Ở góc nghiêng, `L` là tay chân phía xa, `R` là phía gần.

- [ ] **Step 1: Viết test**

```ts
// skeleton.test.ts
const d = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
test("hand lands exactly on a reachable target and bones keep their length", () => {
  const l = limb({ x: 0, y: 0 }, { x: 90, y: 60 }, 100, 90, 1);
  assert.ok(d(l.end, { x: 90, y: 60 }) < 1e-6);
  assert.ok(Math.abs(d(l.root, l.joint) - 100) < 1e-6);
  assert.ok(Math.abs(d(l.joint, l.end) - 90) < 1e-6);
});
test("a target out of reach stretches the limb toward it", () => {
  const l = limb({ x: 0, y: 0 }, { x: 1000, y: 0 }, 100, 90, 1);
  assert.ok(l.end.x > 188 && l.end.x <= 190 && Math.abs(l.end.y) < 1);
});
test("a target on the root itself gives finite numbers", () => {
  const l = limb({ x: 5, y: 5 }, { x: 5, y: 5 }, 100, 90, 1);
  assert.ok([l.joint.x, l.joint.y, l.end.x, l.end.y].every(Number.isFinite));
});
test("bend picks the side the elbow points to", () => {
  const a = limb({ x: 0, y: 0 }, { x: 0, y: 150 }, 100, 90, 1);
  const b = limb({ x: 0, y: 0 }, { x: 0, y: 150 }, 100, 90, -1);
  assert.ok(a.joint.x * b.joint.x < 0);
});
test("toLocal undoes position, scale and flip", () => {
  assert.deepEqual(toLocal({ x: 400, y: 900 }, { x: 500, y: 1300, scale: 0.5, flip: true }), { x: 200, y: -800 });
});

// walk.test.ts, W = { from: 1180, to: 700, start: 0, end: 2.4, stride: 110, scale: 0.88, flip: true }
test("starts at from, ends at to, both feet down and together", () => {
  assert.equal(walkAt(-1, W).x, 1180);
  const e = walkAt(9, W);
  assert.equal(e.x, 700); assert.equal(e.done, true);
  assert.deepEqual([e.footL.x, e.footL.y, e.footR.x, e.footR.y].map((n) => Math.abs(n)), [0, 0, 0, 0]);
});
test("one foot is always on the floor, and a foot on the floor never slides", () => {
  const world = (w: Walk, f: Pt) => w.x - f.x * W.scale; // flip mirrors x
  for (let i = 1; i < 72; i++) {
    const a = walkAt((i - 1) / 30, W), b = walkAt(i / 30, W);
    assert.ok(b.footL.y === 0 || b.footR.y === 0, `frame ${i}: nobody on the floor`);
    for (const k of ["footL", "footR"] as const)
      if (a[k].y === 0 && b[k].y === 0) assert.ok(Math.abs(world(a, a[k]) - world(b, b[k])) < 0.5, `frame ${i}: ${k} slid`);
  }
});
test("body never moves backwards", () => {
  for (let i = 1; i <= 72; i++) assert.ok(walkAt(i / 30, W).x <= walkAt((i - 1) / 30, W).x + 1e-9);
});
test("zero distance stands still", () => {
  const w = walkAt(1, { ...W, to: 1180 });
  assert.equal(w.x, 1180); assert.ok(Number.isFinite(w.footL.x) && w.footL.y === 0);
});
```

- [ ] **Step 2: Chạy, thấy hỏng**

Run: `node --test "remotion-composer/src/svg/tv/__tests__/*.test.ts"`
Expected: FAIL, không tìm thấy `skeleton.ts`.

- [ ] **Step 3: Viết `skeleton.ts`**

`limb` dùng định lý cos; khoảng cách tới đích bị kẹp trong `[|l1-l2| + 0.5, l1 + l2 - 0.5]`. `solve`: chính diện thì hai khuỷu và hai gối cong ra ngoài; nghiêng thì khuỷu cong ra sau, gối cong ra trước. `pose.y` và `pose.lean` chỉ dời hông và vai, không dời bàn chân.

- [ ] **Step 4: Viết `motion.ts`**

Chân trụ được đóng đinh trên sàn, thân luôn ở giữa hai chân:

```ts
// N bước dài L = quãng / N, N = round(|quãng| / stride), tối thiểu 1. Có N + 1 pha.
// dấu chân: plant(j) = from + clamp(j, 0, N) * L
// pha k = floor(s), f = s - k, s = clamp01((t - start) / (end - start)) * (N + 1)
//   chân trụ  = plant(k)            chân bước = plant(k - 1) -> plant(k + 1)
//   x thân    = (plant(k) + lerp(plant(k - 1), plant(k + 1), f)) / 2
//   chân bước: ngang theo smoothstep(f), nhấc cao 34 * sin(pi * f) đơn vị riêng
//   k chẵn thì footR là chân trụ. bob = -8 * sin(pi * f)
```

Vị trí chân trả về là toạ độ riêng: `(plant - x) / scale`, đổi dấu khi `flip`. Quãng bằng 0 hoặc `t >= end` thì đứng yên, hai chân ở 0.

- [ ] **Step 5: Chạy lại test.** Run: như Step 2. Expected: PASS, 9 test.

- [ ] **Step 6: Commit** `feat(svg-tv): add skeleton solver and planted-foot walk`

---

### Task 2: Nhép miệng, chớp mắt, quay người, máy quay

**Files:**
- Create: `remotion-composer/src/svg/tv/talk.ts`, `remotion-composer/src/svg/tv/camera.ts`
- Modify: `remotion-composer/src/svg/tv/motion.ts`
- Test: `remotion-composer/src/svg/tv/__tests__/talk.test.ts`, `remotion-composer/src/svg/tv/__tests__/camera.test.ts`

**Interfaces:**

```ts
// talk.ts
export type Mouth = "closed" | "small" | "wide" | "round";
export function mouthAt(t: number, words: [number, number][]): Mouth;
// motion.ts
export type View = "front" | "side";
export function blinkAt(t: number, seed?: number): boolean;          // 3 khung hình, khoảng 3 giây một lần
export function turnAt(t: number, at: number, from: View, to: View): { view: View; squash: number }; // dài 0.2 s
// camera.ts
export type ShotSize = "wide" | "medium" | "close";
export type Cam = { k: number; tx: number; ty: number };
export function cameraFor(size: ShotSize, focus: { x: number; y: number }, push?: number): Cam;
export function layerShift(depth: number, cam: Cam): number;         // depth 0 = trời, 1 = lớp nhân vật
```

- Hệ số phóng: wide 1, medium 1.4, close 2.2; `push` 0..1 phóng thêm tối đa 6%.
- `focus` (thường là mặt) được đưa tới điểm (490, 640) trên màn hình, rồi kẹp để không lộ mép khung.
- `mouthAt`: trong 75% đầu của một từ đổi giữa `wide` và `round`, mỗi hình 0.14 giây; phần còn lại `small`; ngoài từ thì `closed`.

- [ ] **Step 1: Viết test**

```ts
test("mouth opens inside a word and closes in pauses", () => {
  const w: [number, number][] = [[0.2, 0.6], [1.0, 1.4]];
  assert.equal(mouthAt(0.1, w), "closed"); assert.equal(mouthAt(0.25, w), "wide");
  assert.equal(mouthAt(0.4, w), "round");  assert.equal(mouthAt(0.55, w), "small");
  assert.equal(mouthAt(0.8, w), "closed"); assert.equal(mouthAt(5, w), "closed");
});
test("zero-length and touching words never leave the mouth open", () => {
  const w: [number, number][] = [[0.5, 0.5], [0.5, 0.7], [0.7, 0.9]];
  assert.equal(mouthAt(0.95, w), "closed"); assert.notEqual(mouthAt(0.55, w), "closed");
});
test("turn swaps view at the thinnest moment", () => {
  assert.deepEqual(turnAt(0.9, 1, "side", "front"), { view: "side", squash: 1 });
  assert.equal(turnAt(1.05, 1, "side", "front").view, "side");
  assert.equal(turnAt(1.15, 1, "side", "front").view, "front");
  assert.ok(turnAt(1.1, 1, "side", "front").squash < 0.3);
  assert.deepEqual(turnAt(1.3, 1, "side", "front"), { view: "front", squash: 1 });
});
test("blink lasts 3 frames and differs by seed", () => {
  const n = (s: number) => Array.from({ length: 300 }, (_, i) => blinkAt(i / 30, s));
  assert.ok(n(0).filter(Boolean).length >= 6 && n(0).filter(Boolean).length <= 15);
  assert.notDeepEqual(n(0), n(1));
});
test("frame is always covered, even for a face at the edge", () => {
  for (const size of ["wide", "medium", "close"] as const)
    for (const x of [0, 60, 540, 1080]) for (const y of [0, 700, 1920]) {
      const c = cameraFor(size, { x, y }, 1);
      assert.ok(c.tx <= 0 && c.ty <= 0 && c.tx + 1080 * c.k >= 1080 && c.ty + 1920 * c.k >= 1920);
    }
});
test("close-up puts a centred face above the captions", () => {
  const c = cameraFor("close", { x: 700, y: 920 });
  assert.ok(Math.abs(920 * c.k + c.ty - 640) < 1);
});
test("far layers move less than the actors", () => {
  const c = cameraFor("medium", { x: 700, y: 700 });
  assert.equal(layerShift(1, c), 0); assert.ok(Math.abs(layerShift(0, c)) > Math.abs(layerShift(0.5, c)));
});
```

- [ ] **Step 2: Chạy, thấy hỏng.** Run: `node --test "remotion-composer/src/svg/tv/__tests__/*.test.ts"`
- [ ] **Step 3: Viết ba phần trên.** `layerShift` trả về độ dời ngang trong toạ độ cảnh, tối đa 60 px để nền vẽ dư 200 px mỗi bên luôn đủ.
- [ ] **Step 4: Chạy lại.** Expected: PASS toàn bộ.
- [ ] **Step 5: Commit** `feat(svg-tv): add lip shapes, blink, turn and camera framing`

---

### Task 3: Nét vẽ, khuôn mặt và ông gác ghi

**Files:**
- Create: `tv/ink.tsx`, `tv/face.tsx`, `tv/Actor.tsx`, `tv/cast/guard.tsx`
- Create: `tests/fixtures/tv_model_sheet/scenes.tsx`, `tests/fixtures/tv_model_sheet/timeline.json`
- Test: `remotion-composer/src/svg/tv/__tests__/ink.test.mjs`, `tests/test_e2e_tv_kit.py`

**Interfaces:**
- Consumes: `solve`, `Pose`, `Body` (Task 1); `View`, `blinkAt`, `Mouth` (Task 2)
- Produces:

```tsx
// ink.tsx
export const INK = "#2b2320";
export const Shape: React.FC<{ d: string; fill: string; shade?: string; w?: number; dx?: number; dy?: number; ink?: string }>;
export const Stroke: React.FC<{ d: string; w?: number; color?: string }>;
export const oval: (x: number, y: number, rx: number, ry?: number) => string;
export const tube: (a: Pt, b: Pt, c: Pt, w1: number, w2: number) => string; // viền kín của tay/chân cong, dày w1 -> w2
// face.tsx
export type Mood = "normal" | "happy" | "worried" | "surprised";
export type FaceState = { mood: Mood; look?: Pt; mouth?: Mouth; blink?: boolean };  // look: -1..1
export const Eyes, Brows, Mouth, Cheeks;
// Actor.tsx
export type Character = { body: Body; rest: Record<View, Pose>;
  Head: React.FC<{ view: View; face: FaceState; t: number }>; Torso: React.FC<{ view: View }>;
  Foot: React.FC<{ view: View }>; Hand: React.FC<{ view: View }>;
  arm: { fill: string; shade: string; w: [number, number] }; leg: { fill: string; shade: string; w: [number, number] } };
export const GROUND = 1300;
export const Actor: React.FC<{ who: Character; x: number; y?: number; view: View; flip?: boolean; squash?: number;
  pose?: Partial<Pose>; face: FaceState; t: number; hold?: React.ReactNode }>; // hold vẽ tại bàn tay R, dưới ngón tay
// cast/guard.tsx
export const guard: Character; export const Lantern: React.FC<{ swing: number; lit: boolean }>;
```

- `Shape` lấy mã `clipPath` từ `React.useId()` (bỏ dấu `:`).
- Số đo ông gác ghi: `hipX 44, hipY -300, shoulderX 112, shoulderY -560, neckY -610, upperArm 122, foreArm 118, thigh 132, shin 128, scale 0.86`. Bàn chân đặt ở cổ chân y = -44.
- Thứ tự vẽ chính diện: chân, thân, đầu, khăn, tay. Nghiêng: tay xa, chân xa, chân gần, thân, đầu, khăn, đồ cầm, tay gần.
- Góc nghiêng vẽ mới theo cùng màu và cùng chiều cao: mặt quay phải, một mắt, mũi nhô, ria một bên, lưỡi trai mũ chìa ra trước.

- [ ] **Step 1: Viết test cho mã SVG**

```js
// ink.test.mjs: gộp ink.tsx bằng esbuild (đang có trong node_modules) rồi renderToStaticMarkup
test("two identical shapes get different clip ids and each uses its own", () => {
  const html = renderTwoShapes();
  const ids = [...html.matchAll(/<clipPath id="([^"]+)"/g)].map((m) => m[1]);
  const uses = [...html.matchAll(/clip-path="url\(#([^)]+)\)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, 2); assert.deepEqual(uses, ids);
});
test("a shape without shade has no clip path", () => assert.ok(!renderPlain().includes("clipPath")));
```

- [ ] **Step 2: Viết test chạy thật**

```python
# tests/test_e2e_tv_kit.py
FIXTURES = REPO_ROOT / "tests" / "fixtures"

def _sheet(name: str, tmp_path: Path, **extra) -> Path:
    out = tmp_path / f"{name}.png"
    result = SvgShortRenderer().execute({"mode": "still_sheet", "episode_dir": str(FIXTURES / name),
        "output_path": str(out), "work_dir": str(tmp_path / "work"), **extra})
    assert result.success is True, result.error
    return out

def test_model_sheet_passes_all_three_gates(tmp_path: Path) -> None:
    assert _sheet("tv_model_sheet", tmp_path).is_file()
```

- [ ] **Step 3: Chạy cả hai, thấy hỏng.** Run: `node --test remotion-composer/src/svg/tv/__tests__/ink.test.mjs` và `python -m pytest tests/test_e2e_tv_kit.py -q`
- [ ] **Step 4: Viết `ink`, `face`, `Actor`, `guard`** và bảng soi. Mỗi cảnh trong bảng dài 1 giây, nền màu `#d9cdbb`: `g_front` (4 biểu cảm xếp 2x2), `g_side` (nghiêng phải và trái), `g_lantern` (giơ đèn), `g_mouth` (4 khẩu hình).
- [ ] **Step 5: Chạy lại.** Expected: PASS.
- [ ] **Step 6: Mở ảnh và soi** cạnh `docs/superpowers/specs/2026-12-23-hoat-hinh-tv-2d-mau-ngay-chieu.jpg`. Đạt khi: khớp vai, khuỷu, gối liền nhau; tay cầm đúng quai đèn; 4 biểu cảm phân biệt được khi thu ảnh còn 25%; góc nghiêng nhận ra cùng một người. Chưa đạt thì sửa rồi soi lại.
- [ ] **Step 7: Commit** `feat(svg-tv): add ink, face, actor assembly and the signalman`

---

### Task 4: Cô bé áo mưa

**Files:**
- Create: `tv/cast/girl.tsx`
- Modify: `tests/fixtures/tv_model_sheet/scenes.tsx`, `tests/fixtures/tv_model_sheet/timeline.json`

**Interfaces:**
- Consumes: `Character`, `Actor`, `Shape`, các phần mặt (Task 3); `walkAt` (Task 1); `turnAt` (Task 2)
- Produces: `export const girl: Character;` và `export const Ticket: React.FC`

- Số đo: `hipX 31, hipY -140, shoulderX 66, shoulderY -308, neckY -326, upperArm 62, foreArm 60, thigh 58, shin 52, scale 0.88`. Áo mưa che hông, nên chân chỉ lộ từ gối xuống. Hai bím tóc trễ theo đầu: góc = `-0.6 * head`.

- [ ] **Step 1: Thêm cảnh vào bảng soi:** `k_front` (4 biểu cảm), `k_side`, `k_walk` (6 dáng rải đều trong một chu kỳ `walkAt`), `k_turn` (5 thời điểm của `turnAt`), `duo` (hai ông gác ghi và hai cô bé cùng lúc).
- [ ] **Step 2: Chạy, thấy hỏng ở Gate 2** vì chưa có `cast/girl`. Run: `python -m pytest tests/test_e2e_tv_kit.py -q`
- [ ] **Step 3: Viết `girl.tsx`.**
- [ ] **Step 4: Chạy lại.** Expected: PASS.
- [ ] **Step 5: Mở ảnh và soi.** Đạt khi: 6 dáng đi có chân trước chân sau rõ; cảnh `duo` không ai mất bóng hoặc dính bóng người khác; cô bé cao khoảng 60-65% ông gác ghi.
- [ ] **Step 6: Commit** `feat(svg-tv): add the raincoat girl`

---

### Task 5: Sân ga, ánh sáng và khung cảnh

**Files:**
- Create: `tv/light.tsx`, `tv/sets/Station.tsx`, `tv/Shot.tsx`
- Modify: `tests/fixtures/tv_model_sheet/scenes.tsx`, `tests/fixtures/tv_model_sheet/timeline.json`

**Interfaces:**
- Consumes: `cameraFor`, `layerShift`, `ShotSize` (Task 2); `Shape` (Task 3)
- Produces:

```tsx
// light.tsx
export type LightName = "day" | "sunset" | "night-rain";
export type Glow = { x: number; y: number; r: number };
export const usePalette: () => { sky: [string, string]; cloud: string; cloudFar: string; hill: string; hillNear: string; glass: string; glassShade: string };
export const LightOver: React.FC<{ name: LightName; glows: Glow[]; t: number }>;
// sets/Station.tsx: các lớp cảnh, và vị trí cửa sổ sáng
export const Station: React.FC<{ cam: Cam; t: number }>; export const STATION_GLOWS: Glow[];
// Shot.tsx
export const Shot: React.FC<{ size: ShotSize; on: { x: number; y: number }; push?: number; light: LightName;
  glows?: Glow[]; t: number; set: React.FC<{ cam: Cam; t: number }>; children: React.ReactNode }>;
```

- Màu từng kiểu ánh sáng lấy từ mảng `TH` trong bản nháp. Mép quầng sáng làm bằng gradient, không dùng `feGaussianBlur`, để render nhanh.
- Thứ tự vẽ: nền, nhân vật, lớp nhân màu, quầng sáng, mưa, tối góc. Quầng sáng đi theo máy quay; mưa và tối góc thì không.
- Mưa: 90 vệt, vị trí tính từ chỉ số vệt và `t`, lặp lại liền mạch.
- Sân ga dời lên để sàn khớp `GROUND = 1300`; vẽ dư 200 px mỗi bên. Lớp: trời 0, mây 0.15, đồi 0.3, cây 0.5, tàu 0.8, nhà ga và sàn 1.

- [ ] **Step 1: Thêm cảnh vào bảng soi:** `st_day`, `st_sunset`, `st_night` (toàn cảnh, đủ hai nhân vật), `st_medium` (ông gác ghi), `st_close` (cô bé, đêm mưa).
- [ ] **Step 2: Chạy, thấy hỏng ở Gate 2.** Run: `python -m pytest tests/test_e2e_tv_kit.py -q`
- [ ] **Step 3: Viết ba file.**
- [ ] **Step 4: Chạy lại.** Expected: PASS.
- [ ] **Step 5: Mở ảnh và soi** cạnh hai ảnh mẫu. Đạt khi: không thua ảnh mẫu; không hở mép ở `st_medium` và `st_close`; mặt không nằm trong dải đỏ/cam hay vùng phụ đề; ban đêm vẫn đọc được biểu cảm.
- [ ] **Step 6: Commit** `feat(svg-tv): add station set, three lightings and shot framing`

---

### Task 6: Tập demo ở ga

**Files:**
- Create: `tests/fixtures/tv_station/scenes.tsx`, `tests/fixtures/tv_station/light.ts`, `tests/fixtures/tv_station/timeline.json`, `tests/fixtures/tv_station/words.json`
- Modify: `tests/test_e2e_tv_kit.py`
- Tạo ra, không commit: `projects/ga-may-demo/audio/voice.wav`

**Interfaces:**
- Consumes: mọi thứ ở trên; `wordTuples` từ `SvgSceneProps`
- Produces: `light.ts` chỉ có `export const LIGHT: LightName = "day";` để Task 7 thay từng kiểu.

Câu thoại: **"Cháu đi đâu một mình thế?"** (hợp cả ba kiểu ánh sáng).

| Cảnh | Cỡ | Dài | Diễn biến |
|---|---|---|---|
| `s01` | wide | 3.2 s | Ông đứng ở x 300. Cô bé đi từ x 1180 tới 700 trong 2.6 s, rồi quay chính diện. Ông liếc theo |
| `s02` | medium, vào mặt ông | thời lượng câu thoại + 0.6 s | Ông giơ đèn trong 0.5 s đầu, lo lắng, nói từ 0.4 s |
| `s03` | close, vào mặt cô bé | 2.2 s | Ngạc nhiên 0.9 s, rồi vui |
| `s04` | wide, `push` 0 -> 1 | 2.0 s | Cả hai vui, đèn đung đưa |

- [ ] **Step 1: Tạo giọng** bằng `VoiceStudioTTS` (giọng `Quang-Toan`), lấy mốc từng từ bằng `faster-whisper` và `vi_alignment` đúng như `scene-plan-director.md`. Ghép thành `voice.wav` dài bằng cả tập, câu nói bắt đầu ở giây 3.6. Ghi `words.json` theo giây của cả tập.
- [ ] **Step 2: Viết test**

```python
def test_station_episode_sheet(tmp_path: Path) -> None:
    ep = FIXTURES / "tv_station"
    words = json.loads((ep / "words.json").read_text(encoding="utf-8"))
    timeline = json.loads((ep / "timeline.json").read_text(encoding="utf-8"))
    ends = [round(s["start_sec"] + s["duration_sec"], 3) for s in timeline]
    assert ends[:-1] == [round(s["start_sec"], 3) for s in timeline[1:]]  # không hở, không chồng
    s02 = next(s for s in timeline if s["id"] == "s02")
    assert all(s02["start_sec"] <= w["start_sec"] and w["end_sec"] <= s02["start_sec"] + s02["duration_sec"] for w in words)
    assert _sheet("tv_station", tmp_path, words=words, extra_sample_seconds=[0.8, 1.6, 2.7, 3.5, 4.2, 6.0]).is_file()
```

- [ ] **Step 3: Chạy, thấy hỏng.** Run: `python -m pytest tests/test_e2e_tv_kit.py -q`
- [ ] **Step 4: Viết 4 cảnh.**
- [ ] **Step 5: Chạy lại.** Expected: PASS.
- [ ] **Step 6: Mở ảnh và soi** các thời điểm đi, quay người, giơ đèn, đang nói.
- [ ] **Step 7: Commit** `feat(svg-tv): add station demo episode`

---

### Task 7: Render 3 video, đo thời gian, giao người dùng

**Files:**
- Create: `tests/fixtures/tv_station/render.py`
- Tạo ra, không commit: `output/ga-may-demo/ban-ngay.mp4`, `nang-chieu.mp4`, `dem-mua.mp4`

- [ ] **Step 1: Viết `render.py`:** với mỗi kiểu ánh sáng, chép tập ra thư mục tạm, ghi lại `light.ts`, gọi `svg_short_renderer` `mode="render"` với `words` và `voice.wav`, in thời gian render và số quy ra video 60 giây.
- [ ] **Step 2: Render riêng `night-rain` trước** (nặng nhất). Quy ra quá 6 phút thì giảm số vệt mưa, rồi giảm số quầng sáng, đo lại; ghi cả hai số.
- [ ] **Step 3: Render hai kiểu còn lại.** Kiểm tra bằng `ffprobe`: 1080x1920, 30 fps, `yuv420p`, có tiếng, dài đúng tổng `timeline`.
- [ ] **Step 4: Xem liên tục.** Trích 10 khung hình mỗi giây của `ban-ngay.mp4` thành bảng ảnh, soi: chân không trượt, quay người không nháy, đèn dính tay, miệng khớp tiếng.
- [ ] **Step 5: Chạy lại test liên quan:** `node --test "remotion-composer/src/svg/**/__tests__/*.test.*"` và `python -m pytest tests/test_e2e_tv_kit.py tests/test_svg_short_renderer.py tests/test_e2e_svg_short_smoke.py tests/test_svg_skills_layout.py tests/test_storytelling_pipeline_schema.py -q`. Expected: PASS hết.
- [ ] **Step 6: Commit** `feat(svg-tv): add station demo render script`
- [ ] **Step 7: DỪNG.** Gửi 3 video và số đo cho người dùng. Không làm mốc 2 hay xóa bộ cũ khi người dùng chưa ưng.
