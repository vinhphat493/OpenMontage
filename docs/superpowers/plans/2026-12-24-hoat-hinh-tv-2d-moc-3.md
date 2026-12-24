# Hoạt hình TV 2D, mốc 3: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> Người dùng đã chọn cách làm: thẳng trong một session (`executing-plans`), không chia subagent, một reviewer độc lập ở cuối.

**Goal:** Chọn `svg-2d` là ra bộ hoạt hình mới, bộ 2D cũ biến mất, và có một tập ngắn làm trọn quy trình bằng bộ mới.

**Architecture:** Không viết thêm engine. Hai file test chuyển sang bộ `tv/` trước, rồi xóa bộ cũ, rồi sửa hướng dẫn mà agent đọc khi làm video. Ví dụ trong hướng dẫn được test đem ra chạy thật, để hướng dẫn không lệch khỏi code. Cuối cùng chạy một tập thật, sau đó mới đổi `/batdau`.

**Tech Stack:** Remotion 4, React 18, TypeScript, SVG, `node --test`, Python 3.12 + pytest.

**Spec:** `docs/superpowers/specs/2026-12-23-hoat-hinh-tv-2d-design.md` (mốc 3 của mục 6, mục 7, mục 8)

## Global Constraints

- Xóa đúng danh sách này trong `remotion-composer/src/svg/`: `rig.tsx`, `science.tsx`, `story.tsx`, `effects.tsx`, `captions.tsx`, `theme.ts`, `demos/`; cùng ba demo `SvgScienceDemo`, `SvgStoryDemo`, `SvgCharacterDemo` trong `Root.tsx`. Không xóa file nào khác trong repo.
- Giữ nguyên từng byte: `core.tsx`, `host.tsx`, `wordSlice.ts`, `fonts.ts`, `assets.d.ts`, `cooking.tsx`.
- Hình ông gác ghi, cô bé, sân ga không đổi. Mốc này không sửa gì trong `src/svg/tv/`, trừ thêm test, và trừ khi tập chạy thử cần thêm nhân vật vào kho.
- Tên nội bộ `svg-2d` giữ nguyên. Tên hiện cho người dùng là "Hoạt hình 2D". Không thêm trường vào `brief`, không sửa schema, không hỏi thêm style.
- Người có thật chỉ vẽ dạng bóng, không vẽ mặt, kèm chữ "minh hoạ". 100% nhân vật gốc.
- Một cảnh chỉ một người nói. Chỉ có giọng kể thì không ai nhép miệng.
- Cả video một giọng đọc, coi như lồng tiếng: nhân vật nào cũng nhép miệng được, không phân biệt nam/nữ. (Người dùng chốt 2026-12-24)
- `remotion-composer` giữ React 18. Không thêm thư viện. Không gọi API trả phí.
- Không push, không merge. Stage từng file theo tên, không `git add -A`: repo đang có sẵn nhiều file untracked không thuộc việc này.
- Việc xóa và việc nối phải vào `main` cùng một lần, nên cả mốc nằm trên nhánh `feat/hoat-hinh-tv-2d`.

## Review Focus

1. **Truyện cần nhân vật hoặc bối cảnh chưa có trong kho:** agent vẽ được ngay trong tập, không sửa kho, không kẹt. (Task 3)
2. **Cảnh chỉ có giọng kể:** kế hoạch cảnh ghi `speaker: null` và không ai nhép miệng. (Task 3)
3. **Video tiếng Anh kể chuyện có thật:** nhãn dùng đúng ngôn ngữ (`illustration`) và vẫn nằm trong vùng an toàn. (Task 3)
4. **Video mẫu là biểu đồ, bản đồ, infographic:** không bị gợi ý nhầm sang `svg-2d`, vì bộ mới không có các hình đó. (Task 3)
5. **Video nấu ăn kiểu SVG:** ảnh trước và sau khi xóa giống hệt nhau. (Task 2)

## Chỗ mình tự chọn, bạn xem qua

- **Gợi ý kiểu hình:** 3D vẫn là mặc định. Chuyện sống nhờ nhân vật đi lại, trò chuyện, biểu cảm thì gợi ý "Hoạt hình 2D".
- **Phần khoa học trong `svg-video-studio`:** không xóa `science-shorts.md` và kịch bản mẫu vì spec không liệt kê. Chỉ giữ mẫu kịch bản và luật dẫn nguồn, bỏ mọi tên component cũ.
- **Nền thumbnail của `svg-2d` lấy từ chính cảnh trong tập**, không nhờ AI vẽ (`muse2api_image`). Lý do: AI vẽ ra nhân vật khác trong video, và spec không cho dùng AI vẽ nhân vật hoặc nền trong bộ này. Việc này thêm `publish-director.md` vào danh sách file phải sửa của spec. Các kiểu hình khác giữ như cũ.

## File Structure

| File | Việc |
|---|---|
| `tests/test_svg_short_renderer.py`, `tests/test_e2e_svg_short_smoke.py` | Chuyển sang bộ mới, giữ điều đang kiểm tra |
| `remotion-composer/src/svg/`, `remotion-composer/src/Root.tsx` | Xóa bộ cũ |
| `tests/test_svg_skills_layout.py` | Thêm test canh: không còn chỗ nào gọi bộ cũ |
| `skills/svg-2d/SKILL.md` | Hướng dẫn chính: kho có gì, viết một cảnh, thêm nhân vật/bối cảnh |
| `skills/pipelines/storytelling-shorts/{idea,scene-plan,assets,review,publish}-director.md`, `pipeline_defs/storytelling-shorts.yaml`, `skills/meta/video-reference-analyst.md`, `skills/INDEX.md`, `docs/svg-guide.md` | Nối bộ mới vào quy trình |
| `tests/test_storytelling_pipeline_schema.py`, `tests/test_e2e_tv_kit.py` | Chạy thật các ví dụ trong hướng dẫn |
| `.agents/skills/svg-video-studio/`, `.claude/skills/svg-video-studio/` | Viết lại theo bộ mới, hai bản giống hệt |
| `.claude/commands/batdau.md`, `docs/HANDOFF.md` | Sửa sau cùng |

`script`, `edit`, `compose` director đã rà: không nhắc bộ cũ, không cần sửa.

**Lệnh dùng chung** (chạy từ gốc repo, đặt `PYTHONIOENCODING=utf-8`):
- NHANH, chạy song song được: `node --test "remotion-composer/src/svg/**/__tests__/*.test.*"`; `cd remotion-composer && npx tsc --noEmit -p .`; `.venv/Scripts/python.exe -m pytest tests/test_svg_skills_layout.py tests/test_storytelling_pipeline_schema.py -q`
- HÌNH, chạy lần lượt, không song song với test Remotion nào khác: `.venv/Scripts/python.exe -m pytest tests/test_svg_short_renderer.py -q`, rồi `tests/test_e2e_svg_short_smoke.py`, rồi `tests/test_e2e_tv_kit.py`

---

### Task 1: Chuyển hai file test sang bộ mới

**Files:** Modify `tests/test_svg_short_renderer.py`, `tests/test_e2e_svg_short_smoke.py`.

**Interfaces — Consumes (đã có từ mốc 1, 2):** `mouthAt(t, wordTuples)` từ `@svg-kit/tv/talk`; `IllustrationTag` từ `@svg-kit/tv/cast/Silhouette`; `Shot`, `Actor`, `guard`, `Station`.

Đây là đổi đồ dùng trong test, nên phải xanh trước và sau. Không đổi tên test, không bớt `assert`.

- [ ] **Step 1:** Chạy hai file, ghi số test qua làm mốc.
- [ ] **Step 2: `test_svg_short_renderer.py`** — test bắt prop sai: `<CountUp … wrongProp={123} />` thành `<IllustrationTag wrongProp={123} />`, vẫn đòi lỗi có chữ `wrongProp`. Test nhiều file: `s01` dùng `<IllustrationTag />` trong `Layer`; `s02` dùng `mouthAt(t, wordTuples)`.
- [ ] **Step 3: `test_e2e_svg_short_smoke.py`** — `s01` giữ `TracedSvg` và in kết quả `mouthAt`; `s02` là một `Shot` ở `Station` có `Actor` ông gác ghi, giữ nguyên dòng chữ tiếng Việt có dấu.
- [ ] **Step 4:** Chạy lại hai file, lần lượt. Expected: số test qua bằng Step 1; `git grep -nE "@svg-kit/(rig|science)" tests` không ra gì.
- [ ] **Step 5: Commit** `test(svg-2d): move renderer tests to the TV kit`

### Task 2: Xóa bộ cũ

**Files:** Delete đúng danh sách ở Global Constraints. Modify `remotion-composer/src/Root.tsx` (4 dòng import và 3 `Composition` kèm dòng chú thích của chúng), `tests/test_svg_skills_layout.py`.

**Interfaces — Produces:** `OLD_KIT: re.Pattern` và `test_nothing_points_at_the_old_svg_kit(folder)` trong `test_svg_skills_layout.py`. Task 3 và 4 thêm thư mục vào tham số của test này.

- [ ] **Step 1: Chụp mốc so sánh** vào scratchpad: `npx remotion still src/index.tsx CookingShort916Svg` ở frame 20 và 60 với `dishTitle: "Phở bò tái lăn"`, `steam: {x: 540, y: 900}` (ghi đủ props ra file JSON, truyền đường dẫn tuyệt đối; đã thử: hai lần chụp ra cùng một mã md5); và chạy `.superpowers/sdd/2026-12-24-hoat-hinh-tv-2d-moc-2/snap.mjs`.
- [ ] **Step 2: Test fail**

```python
OLD_KIT = re.compile(
    r"@svg-kit/(\{|(rig|science|story|effects|captions|theme)\b)"
    r"|svg/(rig|science|story|effects|captions|theme|demos)\b|src/(kit|demos)/"
    r"|Svg(Science|Story|Character)Demo"
    r"|\b(mouthFromWords|mouthFromSyllables|CountUp|WhatIfTitle|ScaleBar|FlowArrow|SpaceBg|spinPos"
    r"|DayCounter|SilhouetteGrid|ImpactWord|Smear|poseAt|chestPoint|handAt|armIK|KID_BODY|ADULT_BODY)\b"
)

@pytest.mark.parametrize("folder", ["remotion-composer", "tests", "tools"])
def test_nothing_points_at_the_old_svg_kit(folder: str) -> None:
    listed = subprocess.run(["git", "ls-files", "-z", folder], cwd=ROOT, capture_output=True, check=True).stdout
    files = [ROOT / p for p in listed.decode("utf-8").split("\0") if p and not p.startswith("docs/superpowers/")]
    hits = [str(f) for f in files if f.is_file() and f != Path(__file__).resolve() and OLD_KIT.search(f.read_text("utf-8", "ignore"))]
    assert files and hits == []
```

- [ ] **Step 3: Chạy, thấy fail.** Expected: `remotion-composer` báo `Root.tsx` và các file cũ; `tests`, `tools` qua.
- [ ] **Step 4: `git rm` đúng danh sách, sửa `Root.tsx`.**
- [ ] **Step 5: Kiểm tra.** Test canh qua; `tsc` sạch; `git diff --exit-code a38301c -- remotion-composer/src/svg/{core.tsx,host.tsx,wordSlice.ts,fonts.ts,assets.d.ts,cooking.tsx} remotion-composer/src/svg/tv` không ra gì; hai ảnh nấu ăn trùng từng điểm ảnh với Step 1; `snap.mjs` ra đúng các mã cũ; bộ HÌNH qua.
- [ ] **Step 6: Commit** `feat(svg-2d)!: remove the old SVG kit`

### Task 3: Nối bộ mới vào quy trình kể chuyện

**Files:** Modify `skills/svg-2d/SKILL.md`, 5 director (`idea`, `scene-plan`, `assets`, `review`, `publish`), `pipeline_defs/storytelling-shorts.yaml`, `skills/meta/video-reference-analyst.md`, `skills/INDEX.md`, `docs/svg-guide.md`. Test: `tests/test_storytelling_pipeline_schema.py`, `tests/test_e2e_tv_kit.py`, `tests/test_svg_skills_layout.py`, `remotion-composer/src/svg/tv/__tests__/cast.test.mjs`.

**Interfaces — Produces:** `scene_plan.metadata.svg_2d`, khóa là mã cảnh:

```json
{"s01": {"set": "LivingRoom", "light": "night-rain", "size": "medium", "cast": ["granny", "pupil"], "speaker": "granny"}}
```

- `set`: tên file trong `tv/sets/`. `light`: `day | sunset | night-rain`. `size`: `wide | medium | close`. `cast`: tên file trong `tv/cast/`, hoặc `man | woman | child` cho người dạng bóng. `speaker`: một tên có trong `cast`, hoặc `null` khi chỉ có giọng kể.
- Tên không có trong kho nghĩa là phải vẽ mới; nói rõ điều đó khi xin duyệt `scene_plan`.

- [ ] **Step 1: Test fail**
  - `test_storytelling_pipeline_schema.py::test_svg_2d_scene_plan_example_fits_schema_and_library`: lấy khối `json` trong `scene-plan-director.md`; `validate_artifact("scene_plan", plan)` qua; khóa của `metadata.svg_2d` trùng đúng tập mã cảnh; mỗi cảnh có đúng 5 khóa trên; mọi `set`, `cast` có thật trong kho; `speaker` là `None` hoặc nằm trong `cast`; ví dụ có cả cảnh có người nói lẫn cảnh `None`.
  - `test_storytelling_pipeline_schema.py::test_svg_2d_is_offered_for_character_stories`: `idea-director.md` có "Hoạt hình 2D"; dòng `svg-2d` ở `idea-director.md`, ở `best_for` của YAML và ở `visual_style_hint` không còn `science`, `infographic`, `chart`, `what if`.
  - `test_e2e_tv_kit.py::test_guide_examples_pass_all_three_gates`: lấy mọi khối `tsx` trong `skills/svg-2d/SKILL.md`, ghi ra đúng đường dẫn ở dòng đầu của khối (`// scenes.tsx`, `// cast/shopkeeper.tsx`), chạy `still_sheet` với hai cảnh `s01`, `s02`, mỗi cảnh 2 giây, một từ ở 0.5-1.5. Expected `success is True`.
  - `test_storytelling_pipeline_schema.py::test_svg_2d_thumbnail_comes_from_the_episode`: `publish-director.md` có `svg-2d` và `captions_enabled`; `svg_short_renderer` nằm trong tool của `publish`; các token cũ vẫn còn.
  - `cast.test.mjs`: `<IllustrationTag text="illustration" />` nằm trong x 60-920.
  - Thêm `skills`, `docs`, `pipeline_defs`, `schemas` vào test canh.
- [ ] **Step 2: Chạy, thấy fail.** Riêng test `IllustrationTag` có thể qua ngay vì chỉ ghim điều đang đúng.
- [ ] **Step 3: Viết `skills/svg-2d/SKILL.md`.** Giữ: vai trò của `SvgShortHost`, cách đặt file một tập, 3 cổng kiểm tra, luật cứng (bản quyền, nguồn số liệu, "GIẢ ĐỊNH", vùng an toàn, mọi chuyển động tính từ khung hình), `image_to_svg` là phần thêm. Thay phần còn lại bằng:
  - Bảng kho: 6 nhân vật kèm đồ cầm tay, 3 dạng bóng, 5 bối cảnh kèm mốc đặt ghế và đèn, 3 ánh sáng, 3 cỡ cảnh, 7 biểu cảm.
  - Cách diễn: đi (`walkAt` + `walkPose`), quay (`turnAt`), ngồi (`sitPose` + `mixPose`), nói (`mouthAt`). Nghiêng khi đi, chính diện khi nói.
  - Ví dụ `// scenes.tsx`: `s01` một người nói, `s02` chỉ có giọng kể và dùng nhân vật của ví dụ sau.
  - Ví dụ `// cast/shopkeeper.tsx`: `Character` mới dựng từ `youth`, đổi `Torso` và `seed`.
  - Quy tắc kho: vẽ mới trong `svg_episode/cast/` hoặc `svg_episode/sets/` trước; dùng lại được thì chuyển vào `tv/cast/`, `tv/sets/` và thêm vào danh sách của `cast.test.mjs` / `sets.test.mjs`.
  - Người có thật: `Silhouette` và `IllustrationTag`; video tiếng Anh truyền `text="illustration"`.
  - Người nói: chọn theo câu chuyện. Một giọng lồng tiếng cho mọi nhân vật, không lọc theo giới tính hay tuổi.
  - Giới hạn cần nói với người dùng: bộ này không có hình khoa học hay biểu đồ, cần thì vẽ riêng cho tập.
- [ ] **Step 4: Sửa các file còn lại**
  - `idea-director.md`: tên hiện ra "Hoạt hình 2D"; gợi ý theo mục "Chỗ mình tự chọn"; `cartoon-3d` vẫn là giá trị mặc định của `visual_mode`.
  - `scene-plan-director.md`: thay "kit family" bằng khối `metadata.svg_2d` và ví dụ JSON đủ một `scene_plan` 2 cảnh.
  - `assets-director.md`: viết cảnh theo `metadata.svg_2d`; `still_sheet` chụp thêm lúc quay người, chạm đồ vật, đang nói qua `extra_sample_seconds`; lưu nhân vật dùng lại được vào kho.
  - `review-director.md`: thêm mục soi `svg-2d`: chân trụ không trượt, khớp không rời, chỉ `speaker` nhép miệng và khép ở chỗ nghỉ, cảnh giọng kể không ai nhép, người có thật là dạng bóng có nhãn.
  - `publish-director.md`: riêng `svg-2d`, sau khi Phase 1 được duyệt thì dựng `thumbnail_bg.png` từ một cảnh của tập: `svg_short_renderer` `mode="render"`, timeline một cảnh, `captions_enabled: false`, rồi `ffmpeg` lấy một khung. Không gọi `muse2api_image`. `thumbnail_compositor` thêm chữ như cũ, khổ 9:16.
  - YAML `description`, `best_for`, thêm `svg_short_renderer` vào `tools_available` của `publish`; `video-reference-analyst.md`: `svg-2d` là hoạt hình 2D có nhân vật, nét viền, màu phẳng hoặc dạng bóng; biểu đồ, bản đồ, infographic thì bỏ trống `visual_style_hint` và nói với người dùng là chưa có kiểu phù hợp; `INDEX.md`; `docs/svg-guide.md` (danh sách import và tên gọi).
- [ ] **Step 5: Test pass.** NHANH, rồi `test_e2e_tv_kit.py`. Mở ảnh của `test_guide_examples_pass_all_three_gates` ra xem.
- [ ] **Step 6: Commit** `feat(svg-2d): make the TV kit the svg-2d look`

### Task 4: Viết lại `svg-video-studio`

**Files:** Modify trong `.agents/skills/svg-video-studio/`: `SKILL.md`, `README.vi.md`, `references/{characters,science-shorts,true-stories,layout-text-render}.md`, `examples/{README,script-science-earth-stop}.md`. Chép y nguyên sang `.claude/skills/svg-video-studio/`. Test: `tests/test_svg_skills_layout.py`.

- [ ] **Step 1: Test fail** — đổi tham số test canh thành cả repo (`"."`); thêm: phần `description` ở đầu `SKILL.md` có `characters` và không có `science`; `SKILL.md` có `@svg-kit/tv/`, `skills/svg-2d/SKILL.md`, và vẫn có `sources table`, `Original characters only`, `y 220`.
- [ ] **Step 2: Chạy, thấy fail** ở `.agents` và `.claude`.
- [ ] **Step 3: Viết lại.**
  - `SKILL.md`: giữ 8 luật cứng và quy trình 10 bước; bảng bộ hình trỏ sang `skills/svg-2d/SKILL.md` thay vì chép lại; bỏ mục Demos; "Common mistakes" chỉ giữ lỗi còn đúng với bộ mới.
  - `characters.md`: các trường của `Character`, tỉ lệ 3 đầu và 2.2 đầu, viền `#2b2320` 5 px, một sắc bóng bên phải dưới, cách đưa tay tới một điểm, cách thêm bối cảnh theo kiểu `Place`.
  - `science-shorts.md`: chỉ còn mẫu kịch bản, bảng nguồn, luật nguồn, câu "hình khoa học vẽ riêng cho tập".
  - `true-stories.md`: người bằng `Silhouette`; số ngày là chữ SVG vẽ trong tập.
  - `layout-text-render.md`: phụ đề do `SvgShortHost` lo.
  - `README.vi.md`, `examples/`: đổi câu mẫu sang chuyện có nhân vật, thay tên component cũ bằng mô tả thường.
- [ ] **Step 4: Test pass:** NHANH. Expected: hai bản giống hệt, cả repo không còn chỗ gọi bộ cũ.
- [ ] **Step 5: Commit** `docs(svg-video-studio): rewrite for the TV kit`

### Task 5: Một tập ngắn từ đầu tới cuối

**Files:** chỉ trong `projects/<tập>/` và `output/<tập>/` (không vào git). Nếu có nhân vật hoặc bối cảnh dùng lại được: thêm vào `tv/cast/` hoặc `tv/sets/` kèm test, commit riêng.

Chạy đúng pipeline `storytelling-shorts` với `visual_mode: "svg-2d"`, tiếng Việt, 45 giây, giọng `Quang-Toan`, không nhạc. **Dừng chờ người dùng duyệt ở `idea`, `script`, `scene_plan`, `assets`, `publish`** như pipeline quy định. Mình đưa 3 chủ đề ở `idea`, người dùng chọn.

Tập phải có: một cảnh đi, một cảnh ngồi, một cảnh bà cụ nói (lồng bằng `Quang-Toan`), một cảnh chỉ giọng kể, một cảnh đêm mưa, và bà cụ chống gậy đi (chưa từng xem lúc chuyển động).

- [ ] **Step 1:** `idea` tới `scene_plan`, chỉ đọc hướng dẫn mới. Hướng dẫn thiếu hay sai ở đâu thì sửa hướng dẫn, không lách.
- [ ] **Step 2:** `assets`: viết cảnh, `still_sheet`, tự xem ảnh, sửa, gửi người dùng.
- [ ] **Step 3:** `edit`, `compose`, `review`. Expected: `output/<tập>/final.mp4` 1080x1920, 30 fps, `yuv420p`, 48 kHz stereo, 45-60 giây; `metadata.json` hợp lệ.
- [ ] **Step 4:** Đo thời gian render. Expected: tối đa 6 phút cho mỗi 60 giây video. Không đạt thì báo số thật.
- [ ] **Step 5:** Soi khung hình lúc đi, quay, ngồi, nói. Gửi video.
- [ ] **Step 6: `publish`.** Phase 1: 3 tiêu đề tốt nhất, mô tả, hashtag, tag, chữ trên thumbnail, rồi dừng chờ duyệt. Phase 2: thumbnail và gói đăng. Expected: có `thumbnail_bg.png`, `thumbnail.png` 1080x1920, `publish_package.json`, `publish_package.md` trong `output/<tập>/`; nhân vật trên thumbnail giống trong video. Chỉ tạo file trên máy, không đăng lên YouTube.
- [ ] **Step 7:** Commit phần hướng dẫn đã sửa (nếu có) `docs(svg-2d): fix gaps found by the first episode`

### Task 6: `/batdau`, bàn giao, reviewer

**Files:** Modify `.claude/commands/batdau.md`, `docs/HANDOFF.md`, `tests/test_svg_skills_layout.py`.

- [ ] **Step 1: Test fail** — `batdau.md` có "Hoạt hình 2D" và không còn "SVG động".
- [ ] **Step 2:** Dòng "Kể chuyện": `hình: 3D / tranh 2D / Hoạt hình 2D (chuyện có nhân vật trò chuyện, đi lại thì gợi ý Hoạt hình 2D, còn lại gợi ý 3D)`.
- [ ] **Step 3:** `HANDOFF.md`: mốc 2 và 3 đã xong trên nhánh, chưa vào `main`; bỏ các việc đã làm; ghi điểm yếu còn lại (đầu gối tròn khi tay rời đùi lúc ngồi, người ngồi không quay đầu được, phụ đề ngắt câu chưa khéo).
- [ ] **Step 4:** Chạy NHANH và HÌNH đầy đủ. Expected: qua hết, `git status` không có thay đổi ngoài ý muốn.
- [ ] **Step 5: Commit** `docs: offer the TV cartoon look in /batdau`
- [ ] **Step 6: Một reviewer độc lập** đọc `git diff a38301c..HEAD` cùng spec và plan này. Sửa lỗi thật, chạy lại test liên quan, commit, báo người dùng.

**Dừng ở đây.** Push hay merge chỉ khi người dùng bảo.
