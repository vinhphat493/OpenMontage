# Short theo lô: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Gõ `/lo-video 10 2027-01`, duyệt đề tài, kịch bản và video cuối, rồi nhận các Short chuyện có thật đã đóng gói.

**Architecture:** Không có pipeline hay chương trình điều phối mới. Mỗi tập là một project `storytelling-shorts` / `svg-2d` bình thường; phần "lô" là một file hướng dẫn cho agent (`batch-director.md`) và một bảng trạng thái (`batches/<tháng>/plan.md`). Code mới chỉ có ba phần: phụ đề hai cách viết (Python), bộ hình chuyển từ `story-lib` (TSX), và đường giọng ElevenLabs dùng lại công cụ sẵn có.

**Tech Stack:** Python 3.12 + pytest, Remotion 4 / React 18 / TypeScript / SVG, `node --test`, FFmpeg.

**Spec:** `docs/superpowers/specs/2026-12-25-short-theo-lo-design.md`. Đọc cả hai file.

## Global Constraints

- Nhánh `feat/short-theo-lo`, làm ngay trong `D:\Phat\Ferb-claude-code\openmontage-cooking`, không tạo worktree (`projects/`, `.env`, nhạc không có trong git). Không push, không merge khi người dùng chưa bảo.
- `git status` đang có nhiều file lạ (`graphify-out/`, `tmp_*`, `_e2e_run/`, `ARCHITECTURE.md`...). Không phải của plan này: không xoá, không add. Luôn `git add` theo đúng tên file.
- Repo công khai. Không commit kịch bản, nhạc, `.env`, khoá API. Không in khoá ra màn hình.
- Không gọi ElevenLabs, vidIQ hay API trả phí khi chưa báo số credit và chưa được người dùng đồng ý.
- `remotion-composer` giữ React 18. Chỉ được thêm `@types/d3-geo` và `@types/topojson-client` (devDependencies).
- Chuyển động chỉ tính từ `t` / `globalSec`. Cấm `@keyframes`, CSS `transition`, `Date.now()`, `Math.random()`.
- Người có thật trong video theo lô: người chung chung, có mặt, không giống người thật, không logo hay cờ, không nhãn "minh hoạ". Video lẻ giữ luật cũ (bóng không mặt, có nhãn).
- Mỗi cảnh chỉ dùng người của một bộ (`tv` hoặc `world`); đồ vật trộn tự do.
- Mọi file `.md` trong `.agents/skills/svg-video-studio` không được chứa chữ `ElevenLabs` (test canh), và phải giống hệt bản trong `.claude/skills/svg-video-studio`.
- Thư mục gốc `C:\Users\ADMIN\Downloads\handoff-claude-code`: chỉ đọc và chép, không sửa.
- Chạy Python bằng `.venv/Scripts/python.exe`. Render Remotion lần lượt, không chạy hai lệnh cùng lúc.
- Commit kết thúc bằng dòng `Co-Authored-By:` theo chỉ dẫn của session đang chạy.

**Tên thư mục:** thư mục bộ hình là `remotion-composer/src/svg/world/` (`@svg-kit/world/...`), không phải `story/`. `test_nothing_points_at_the_old_svg_kit` cấm `@svg-kit/story` vì đó là tên bộ 2D đã bỏ.

## Review Focus

1. **Whisper ghi "33" trong khi lời gửi đi là "ba mươi ba":** số từ lệch quá 5% thì cả bài rơi về chia đều thời gian, phụ đề trôi. Số phải được tách ra trước khi khớp. (Task 1)
2. **Chữ hiện không có phần đọc tương ứng:** không chữ nào biến mất khỏi phụ đề, thời gian không chạy lùi. (Task 1)
3. **Tên riêng dính dấu câu hoặc lặp lại ("San José, ... San José!"):** đổi đủ mọi lần, dấu câu còn nguyên. (Task 1)
4. **Chọn ElevenLabs mà chưa chọn giọng:** công cụ âm thầm dùng giọng tiếng Anh mặc định và vẫn trừ credit. Phải dừng để hỏi. (Task 4)
5. **Gõ lại `/lo-video 10 2027-01` khi lô tháng đó đã có:** không ghi đè bảng cũ, hỏi làm tiếp hay lập lô khác. (Task 6)

## File Structure

| File | Việc |
|---|---|
| `tools/audio/caption_words.py` | Chữ đọc ↔ chữ hiện, ngắt trang phụ đề |
| `tools/video/svg_short_renderer.py` | Chuyển dấu ngắt trang sang Remotion |
| `remotion-composer/src/svg/world/` | Bộ hình chuyển từ `story-lib/src/lib`, thêm `scenes/` |
| `skills/svg-2d/LIBRARY.md` | Danh sách cả hai bộ hình và các cảnh đã duyệt |
| `tests/fixtures/world_mix/` | Tập giả chứng minh hai bộ dùng chung được |
| `pipeline_defs/storytelling-shorts.yaml` và các director | Thêm giọng ElevenLabs, luật người thật cho lô |
| `skills/pipelines/storytelling-shorts/batch-director.md`, `.claude/commands/lo-video.md` | Cách làm một lô |
| `README.md`, `requirements.txt` | Cho người tải repo về |

**Chạy test** (các dòng chạy song song được, trừ khi có render):

```bash
.venv/Scripts/python.exe -m pytest tests/test_caption_words.py tests/test_vi_alignment.py tests/test_svg_short_renderer.py -q
.venv/Scripts/python.exe -m pytest tests/test_svg_skills_layout.py tests/test_storytelling_pipeline_schema.py tests/test_batch_shorts.py -q
node --test "remotion-composer/src/svg/**/__tests__/*.test.*"
cd remotion-composer && npx tsc --noEmit
```

Mốc so sánh trước khi bắt đầu: `tsc` không lỗi; `test_vi_alignment` + `test_svg_skills_layout` + `test_storytelling_pipeline_schema` + `tools/test_elevenlabs_timestamps` là 33 passed.

---

### Task 1: Phụ đề hai cách viết

**Files:** Create `tools/audio/caption_words.py`, `tests/test_caption_words.py`. Modify `tools/video/svg_short_renderer.py` (`build_svg_short_props`, chỗ dựng `built_words`), `tests/test_svg_short_renderer.py`, `skills/pipelines/storytelling-shorts/script-director.md`, `skills/pipelines/storytelling-shorts/scene-plan-director.md`.

**Interfaces — Produces:**
- `spoken_text(text: str, say: dict[str, str]) -> str`: đổi chữ hiện sang chữ đọc, cả từ, ưu tiên cụm dài.
- `expand_numbers(words: list[dict]) -> list[dict]`: từ nào có chữ số thì đổi bằng `normalize_for_tts`, chia đều thời gian cho các từ mới. Từ khác giữ nguyên.
- `caption_words(text: str, spoken: list[dict], compounds: Iterable[str] = (), page_size: int = 4) -> list[dict]`: trả `{"word", "start_sec", "end_sec"}`, thêm `"page_break_after": True` ở cuối trang. `spoken` nhận cả `start_sec/end_sec` lẫn `start/end`.
- `COMPOUNDS: tuple[str, ...]`: chép đủ danh sách trong `story-lib/src/lib/ui/phrases.ts`.
- Kịch bản khai ở `script.metadata.say` (`{"San José": "San Hô-xê"}`) và `script.metadata.compounds` (danh sách, không bắt buộc). `full_narration_text` luôn là chữ hiện.

- [x] **Step 1: Test fail**

```python
SAY = {"San José": "San Hô-xê", "Chile": "Chi-lê"}

def timed(text):
    return [{"word": w, "start_sec": i * 0.5, "end_sec": (i + 1) * 0.5} for i, w in enumerate(text.split())]

def captions(text, say=SAY, **kw):
    return caption_words(text, timed(normalize_for_tts(spoken_text(text, say))), **kw)

def breaks(words):
    return [w["word"] for w in words if w.get("page_break_after")]

def test_shows_real_names_and_digits_with_the_spoken_timing():
    words = captions("Mỏ San José ở Chile sập. 33 người bị kẹt.")
    assert " ".join(w["word"] for w in words) == "Mỏ San José ở Chile sập. 33 người bị kẹt."
    n33 = next(w for w in words if w["word"] == "33")
    assert (n33["start_sec"], n33["end_sec"]) == (3.0, 4.5)
    assert breaks(words) == ["ở", "sập.", "kẹt."]

def test_repeated_name_keeps_its_punctuation():
    assert spoken_text("San José, rồi lại San José!", SAY) == "San Hô-xê, rồi lại San Hô-xê!"
    assert [w["word"] for w in captions("San José, rồi lại San José!")] == ["San", "José,", "rồi", "lại", "San", "José!"]

def test_name_inside_a_longer_word_is_left_alone():
    assert spoken_text("Chilean", SAY) == "Chilean"

def test_compound_and_number_with_unit_stay_on_one_page():
    assert breaks(captions("Họ tìm nơi trú ẩn dưới lòng đất.")) == ["nơi", "dưới", "đất."]
    assert breaks(captions("Cả đội tìm được 33 người.")) == ["được", "người."]
    assert breaks(captions("Con tàu lao dốc đá.", compounds=["dốc đá"])) == ["lao", "đá."]

def test_word_with_no_spoken_match_is_kept_and_time_never_runs_back():
    words = caption_words("một hai ba bốn", timed("một bốn"))
    assert [w["word"] for w in words] == ["một", "hai", "ba", "bốn"]
    assert all(a["end_sec"] <= b["start_sec"] <= b["end_sec"] for a, b in zip(words, words[1:]))

def test_whisper_digits_are_split_before_matching():
    heard = [{"word": "33", "start_sec": 0.0, "end_sec": 0.9}, {"word": "người.", "start_sec": 0.9, "end_sec": 1.2}]
    out = expand_numbers(heard)
    assert [w["word"] for w in out] == ["ba", "mươi", "ba", "người."]
    assert [w["end_sec"] for w in out] == [0.3, 0.6, 0.9, 1.2]
    aligned = align_whisper_to_ground_truth("ba mươi ba người.", out, 1.2)
    assert aligned["alignment_mode"] == "whisper_mapped"

def test_plain_text_keeps_word_and_time():
    plain = timed("xin chào các bạn")
    assert [(w["word"], w["start_sec"], w["end_sec"]) for w in caption_words("xin chào các bạn", plain)] == [
        (w["word"], w["start_sec"], w["end_sec"]) for w in plain]
```

  Trong `tests/test_svg_short_renderer.py`: `build_svg_short_props` với `words=[{"word": "a", "start_sec": 0, "end_sec": 1, "page_break_after": True}, {"word": "b", "start_sec": 1, "end_sec": 2}]` cho từ đầu có `"pageBreakAfter": True`, từ sau **không** có khoá đó (tập cũ ra props y như trước).

- [x] **Step 2: Chạy, thấy fail** — `.venv/Scripts/python.exe -m pytest tests/test_caption_words.py tests/test_svg_short_renderer.py -q`. Expected: lỗi import và lỗi thiếu `pageBreakAfter`.
- [x] **Step 3: Viết `caption_words.py`.**
  - Khớp: `difflib.SequenceMatcher(autojunk=False)` trên `_fold_vi` (dùng lại từ `vi_alignment`) của chữ hiện và chữ đọc. Đoạn hai bên bằng số từ thì lấy thời gian 1-1; khác số từ thì chia đều quãng thời gian của phía đọc; phía đọc rỗng thì độ dài 0 tại mốc cuối trước đó.
  - Dính trang, theo `phrases()` của `phrases.ts`: từ ghép, số với từ ngay sau nó, `ngày|tháng|năm|thứ` với số. Không dính qua dấu câu.
  - Gom nhóm vào trang tối đa `page_size` từ; ngắt sau từ kết thúc bằng `.`, `!`, `?`, `…` (cho phép dấu ngoặc đóng phía sau).
- [x] **Step 4: Sửa renderer** — chỉ thêm `pageBreakAfter` khi từ có `page_break_after` đúng. `SvgShortHost` đang dùng 4 từ mỗi trang, khớp `page_size` mặc định; không sửa `CaptionOverlay`.
- [x] **Step 5: Sửa hướng dẫn.**
  - `script-director.md`: viết lời bằng chữ hiện. Khai `metadata.say` cho mọi tên nước ngoài và mọi ngày kiểu `5/8/2010` (bộ đọc số để nguyên dấu `/`). Số thường không cần khai.
  - `scene-plan-director.md` bước 1-2: gửi giọng `spoken_text(full_narration_text, say)`; tiếng Việt thì `expand_numbers` lên kết quả Whisper rồi `align_whisper_to_ground_truth` với `normalized_text`; sau đó `caption_words(...)` và lưu vào `words.json`.
- [x] **Step 6: Chạy lại toàn bộ khối test ở trên** (trừ `test_batch_shorts.py`, chưa có). Expected: pass hết.
- [x] **Step 7: Commit** — `feat(audio): show real names and digits in captions while the voice reads them out`

### Task 2: Đưa bộ hình `world` vào repo

**Files:** Create `remotion-composer/src/svg/world/**` (chép từ `story-lib/src/lib` và `story-lib/src/scenes/heroes.tsx`), `remotion-composer/src/svg/world/__tests__/world.test.mjs`, `skills/svg-2d/LIBRARY.md`. Modify `remotion-composer/package.json` + lockfile, `skills/svg-2d/SKILL.md`, `skills/INDEX.md`.

**Interfaces — Produces:** giữ nguyên tên xuất của `story-lib`: `Person`, `PEOPLE`, `Animal`, `ANIMALS`, `WorldMap`, `Mesh`, `buildAircraft/AIRCRAFT`, `buildShip/SHIPS`, `buildRocket/ROCKETS`, `SPACECRAFT`, các hình trong `scene/{Backdrop,Machines,Props,Structures}` và `ui/Overlay`. Đường dẫn: `@svg-kit/world/<nhóm>/<File>`.

- [x] **Step 1: Test fail** — `world.test.mjs`, dùng `render` của `../../tv/__tests__/render.mjs`:
  - mọi `PEOPLE` với mọi `Expr`; mọi `ANIMALS`; mọi `AIRCRAFT`, `SHIPS`, `ROCKETS`, `SPACECRAFT` qua `Mesh`; mỗi component xuất ra từ `scene/` và `ui/Overlay` một lần; một `WorldMap` có marker và route: HTML không chứa `NaN|undefined|Infinity` và có ít nhất một `<path` hoặc `<polygon`;
  - vẽ cùng một thứ hai lần cho HTML giống hệt nhau;
  - mọi file trong `world/` không chứa `Math.random`, `Date.now`, `@keyframes`, `staticFile`.
- [x] **Step 2: Chạy, thấy fail** — `node --test "remotion-composer/src/svg/world/__tests__/*.test.*"`
- [x] **Step 3: Chép và nối.** Không chép `preview/`, `ep01/`, `Root.tsx`, `kit/`, `ui/phrases*`, `hudson/`. `FONT` lấy từ `src/svg/fonts.ts`. `heroes.tsx` vào `world/scenes/heroes.tsx`, đầu file ghi một dòng: chỉ để tham khảo bố cục. `npm install -D @types/d3-geo @types/topojson-client`.
- [x] **Step 4: Chạy test node, `tsc --noEmit`, `test_svg_skills_layout.py`.** Expected: pass; không tên nào vướng `OLD_KIT`. Nếu vướng thì đổi tên trong `world/`, không nới test.
- [x] **Step 5: `LIBRARY.md`** — chuyển hai bảng nhân vật và bối cảnh ở mục 2 của `SKILL.md` sang đây; thêm bảng `world` (nhóm, import, có gì, tham số chính) và bảng "Cảnh đã duyệt" (tên, là gì, dùng ở tập nào; ban đầu trống). `SKILL.md` mục 2 trỏ sang, giữ lại phần ánh sáng, cỡ cảnh, tâm trạng. Sửa trong `SKILL.md`: mục 1 (giờ đã có bản đồ, máy móc, đồng hồ đo) và mục 5 (tra `LIBRARY.md` trước khi vẽ; tập được duyệt thì chuyển hình **và file cảnh** vào kho, thêm dòng vào bảng). Thêm dòng vào `skills/INDEX.md`.
- [x] **Step 6: Commit** — `feat(svg-2d): bring in the people, vehicles, maps and machines kit`

### Task 3: Trộn hai bộ, luật vẽ người thật

**Files:** Create `tests/fixtures/world_mix/{scenes.tsx,timeline.json,words.json}`. Modify `tests/test_e2e_tv_kit.py`, `skills/svg-2d/SKILL.md`, `skills/pipelines/storytelling-shorts/{scene-plan,review}-director.md`, `.agents/skills/svg-video-studio/SKILL.md` và `references/true-stories.md` (rồi chép sang `.claude/`), `tests/test_svg_skills_layout.py`.

**Interfaces — Produces:** `brief.metadata.batch: "2027-01"` đánh dấu tập thuộc lô. `scene_plan.metadata.svg_2d.<id>.cast` nhận thêm tên trong `PEOPLE`, `set` nhận thêm `"world"` khi nền dựng từ `world/scene`.

- [x] **Step 1: Test fail**
  - `test_e2e_tv_kit.py`: `test_world_mix_sheet` render tập `world_mix` qua `_sheet` có `words`, mỗi cảnh một ca để chạy riêng bằng `-k`.
  - `test_svg_skills_layout.py`: `skills/svg-2d/SKILL.md`, `scene-plan-director.md`, `review-director.md` và `svg-video-studio/SKILL.md` đều chứa `metadata.batch`.
- [x] **Step 2: Chạy, thấy fail.**
- [x] **Step 3: Viết 4 cảnh** trong khung an toàn x 60-920, y 220-1335:
  - `mine`: thợ mỏ của `world`, giàn khoan, mặt cắt lòng đất;
  - `plane`: máy bay `Mesh` bay qua trời, máy quay `push`;
  - `map`: `WorldMap` có Chile, một marker, một route;
  - `mixed`: `granny` của `tv` trong `LivingRoom`, cạnh một `Panel` hoặc `DateCard` của `world`.

  `words.json` phải được sinh bằng `caption_words` từ câu "Mỏ San José ở Chile sập. 33 người bị kẹt.". Hình `world` đặt làm con của `Shot`, dùng toạ độ cảnh và ăn cùng lớp ánh sáng. Nếu ánh sáng của `Shot` làm hỏng màu `world` thì sửa ở `world`, không sửa `Shot`.
- [x] **Step 4: Sửa luật ở cả 5 file:** có `brief.metadata.batch` thì người thật là người chung chung có mặt, không giống người thật, không logo/cờ, không nhãn; cảnh có người chết dùng `Silhouette` hoặc `MemorialCard`, không tả thương tích. Không có `batch` thì y như cũ. Chép `.agents/skills/svg-video-studio` sang `.claude/skills/` để giống từng byte.
- [x] **Step 5: Render và tự mở ảnh xem.** Khớp không rời, viền hai bộ không chỏi, dấu tiếng Việt đủ, phụ đề hiện "San José" và "33". Render thêm một đoạn 5 giây có phụ đề (`mode="render"`).
- [x] **Step 6: Chạy lại toàn bộ khối test. Commit** — `feat(svg-2d): mix both kits in one episode, and let batch episodes draw people with faces`

> **DỪNG 1.** Gửi người dùng tờ ảnh 4 cảnh và đoạn 5 giây. Chờ đồng ý về hình trước khi sang Task 4.
>
> **Sửa 2026-12-25:** người dùng giao agent tự xem và duyệt phần hình, rồi họ tự chạy lại sau. Vẫn gửi ảnh, nhưng không chờ.

### Task 4: Giọng ElevenLabs khi không có VoiceStudio

**Files:** Modify `pipeline_defs/storytelling-shorts.yaml`, `skills/pipelines/storytelling-shorts/{idea,scene-plan}-director.md`, `.claude/commands/batdau.md`, `CLAUDE.md`, `AGENTS.md`, `skills/INDEX.md`, `tests/test_storytelling_pipeline_schema.py`, `tests/test_caption_words.py`. Không sửa `tools/audio/elevenlabs_tts.py`.

**Interfaces — Produces:** `brief.metadata.voice_provider: "voicestudio" | "elevenlabs"` (thiếu thì là `voicestudio`); `brief.metadata.voice` là tên giọng VoiceStudio hoặc `voice_id` ElevenLabs. `words.json` cùng dạng ở cả hai đường.

- [x] **Step 1: Test fail**
  - Schema: `elevenlabs_tts` rời `FORBIDDEN_PAID_CLOUD_TOOLS` (các tên khác giữ nguyên) và có trong `get_stage_tools(manifest, "scene_plan")`; `voicestudio_tts` và `elevenlabs_tts` nằm trong `optional_tools` của cả ba mode, không mode nào bắt buộc `voicestudio_tts`.
  - `scene-plan-director.md` chứa đủ `elevenlabs_tts`, `eleven_v4`, `with_timestamps`, `voice_id`, `credit`.
  - `test_caption_words.py`: dựng `alignment` giả cho `"ba mươi ba người."` (mỗi ký tự 0,1 giây), qua `ElevenLabsTTS.words_from_alignment` rồi `caption_words("33 người.", ...)`: được `["33", "người."]`, `33` chạy từ 0.0 tới 1.0.
- [x] **Step 2: Chạy, thấy fail. Step 3: Sửa file.** Nội dung phải có trong `scene-plan-director.md`:

```python
elevenlabs_tts.execute({
    "text": normalize_for_tts(spoken_text(full_narration_text, say)),  # tiếng Anh thì bỏ normalize_for_tts
    "voice_id": brief["metadata"]["voice"],
    "model_id": "eleven_v4",
    "with_timestamps": True,
    "output_format": "pcm_24000",
    "output_path": "projects/<project>/audio/voice.wav",
})
```

  - `data.word_timestamps` đi thẳng vào `caption_words`, không cần Whisper để canh; Whisper chỉ để nghe lại, chạy CPU.
  - Luôn ghi rõ `model_id`: mặc định của công cụ là `eleven_multilingual_v2`, không có tiếng Việt.
  - Chưa có `voice_id` thì dừng và hỏi; không gọi công cụ, vì nó sẽ dùng giọng tiếng Anh mặc định.
  - Báo credit trước mỗi lần gọi: số ký tự **chữ đọc** x 0,5 (đo từ ep01: 922 ký tự, 461 credit), cộng 10% dự phòng. Nói rõ đây là ước tính, đối chiếu với số dư sau tập đầu. Chỉ gọi khi người dùng đồng ý; vượt mức đã duyệt thì dừng.
  - VoiceStudio không chạy thì báo và đưa hai lựa chọn: bật VoiceStudio, hoặc dùng ElevenLabs. Không tự đổi.
- [x] **Step 4:** Đổi các câu "zero paid cloud TTS", "clone-only", "Zero paid cloud APIs" trong những file trên thành: mặc định VoiceStudio 0 đồng, ElevenLabs khi người dùng chọn và duyệt credit. `/batdau` chỉ hỏi về giọng khi `check_ready()` trả `False`. `CLAUDE.md` và `AGENTS.md` sửa cùng nội dung.
- [x] **Step 5: Chạy test. Commit** — `feat(storytelling): offer ElevenLabs when VoiceStudio is not there`

### Task 5: README và cài đặt từ thư mục trống

**Files:** Modify `README.md` (chỉ phần tiếng Việt phía trên `<details>`), `requirements.txt`, `.env.example` nếu thiếu biến.

- [x] **Step 1:** Thêm `faster-whisper>=1.2.1` và `yt-dlp` vào `requirements.txt`.
- [x] **Step 2: Viết lại phần đầu README**, theo thứ tự: repo làm được gì (Short chuyện có thật, kể chuyện 3D/2D, nấu ăn) → bảng công cụ → cài trên Windows có GPU → cài trên máy cloud (không GPU, dùng ElevenLabs) → làm video đầu tiên bằng `/batdau` → làm theo lô bằng `/lo-video` → thứ không có trong repo → kiểm thử. Phần `cooking-asmr` hiện có rút gọn thành một mục.
  - Bảng công cụ có cột: công cụ, để làm gì, bắt buộc khi nào, cách cài, lệnh kiểm tra. Các dòng: Git, Python 3.10+, Node.js (đúng bản trong `.node-version`), FFmpeg, Claude Code, [VoiceStudio](https://github.com/VoiceStudio-Labs/VoiceStudio), ElevenLabs, faster-whisper, yt-dlp, muse2api, `last30days` ([mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill)), `yt-viral` và `yt-plan` ([Jakeschincariol/youtube-agent-skill](https://github.com/Jakeschincariol/youtube-agent-skill)).
  - Mở README của từng repo ngoài để chép đúng lệnh cài. Không đoán lệnh. Chỗ nào không tìm được cách cài công khai (ví dụ `muse2api`) thì ghi thẳng là không có và loại video nào không làm được.
  - Lệnh clone trỏ tới `https://github.com/vinhphat493/OpenMontage.git`. Không còn đường dẫn `D:\Phat\...`.
  - `MUSE2API_KEY=your_muse2api_key_here`, giống `.env.example`.
- [x] **Step 3: Kiểm:** `git grep -nE "D:.Phat|m2a_muse" README.md` không ra gì.
- [x] **Step 4: Thử thật:** `git clone` repo trên máy vào một thư mục trống ngoài repo, checkout nhánh này, làm đúng từng lệnh của đường Windows trong README, rồi chạy `pytest tests/test_e2e_tv_kit.py -k station_ -q`. Expected: pass và có ảnh. Lệnh nào không chạy thì sửa README, làm lại từ thư mục trống. Xong thì xoá đúng thư mục vừa tạo.
- [x] **Step 5: Commit** — `docs: tell people who download the repo what to install`

> **DỪNG 2.** Gửi README. Hỏi người dùng có muốn thử một câu ngắn qua ElevenLabs không: cần khoá trong `.env`, một `voice_id`, và báo số credit của đúng câu đó. Không muốn thì ghi "chưa thử thật" và đi tiếp.

### Task 6: Lệnh `/lo-video`

**Files:** Create `skills/pipelines/storytelling-shorts/batch-director.md`, `.claude/commands/lo-video.md`, `tests/test_batch_shorts.py`. Modify `skills/INDEX.md`, `.gitignore`. Chép, không commit: `handoff-claude-code/kich-ban/` → `batches/kich-ban/`, `am-thanh/dung-chung/cuu-ho-nen-62s.wav` → `assets/bgm/cuu-ho/`, `am-thanh/hudson-1549/music_ext.wav` → `assets/bgm/hang-khong/`.

**Interfaces — Produces:** `batches/<YYYY-MM>/plan.md`, `batches/<YYYY-MM>/kich-ban/<NN>-<slug>.md`, project `projects/<YYYY-MM>-<NN>-<slug>/`. Trạng thái: `chờ duyệt đề tài`, `chờ duyệt kịch bản`, `đã duyệt`, `đang làm`, `chờ xem`, `xong`, `hỏng`.

- [x] **Step 1: Test fail** — `tests/test_batch_shorts.py`:
  - `lo-video.md` có `description` và trỏ tới `batch-director.md`; `skills/INDEX.md` nhắc `batch-director.md`;
  - `batch-director.md` chứa mọi trạng thái ở trên và: `last30days`, `yt-viral`, `yt-plan`, `approval_policy`, `metadata.batch`, `LIBRARY.md`, `freezedetect`, `blackdetect`, `voice_provider`, `không ghi đè`;
  - `git check-ignore` nhận `batches/x.md`, `assets/bgm/cuu-ho/x.wav`, `assets/bgm/hang-khong/x.wav`; `git ls-files batches assets/bgm/cuu-ho assets/bgm/hang-khong` rỗng.
- [x] **Step 2: Chạy, thấy fail. Step 3: Viết `batch-director.md`** (tiếng Việt, dưới khoảng 200 dòng), theo mục 4-9 và 11 của thiết kế. Các quyết định phải ghi rõ:
  - **Đọc lệnh:** `<số> <YYYY-MM>` là lô mới, `<YYYY-MM>` là làm tiếp. Lô tháng đó đã có mà gõ kèm số: không ghi đè, hỏi làm tiếp hay đặt tên khác (`2027-01-b`). Thiếu hoặc sai dạng thì hỏi lại.
  - **Tìm skill research** ở `~/.claude/skills`, `.claude/skills`, `../.claude/skills`; không có trong danh sách của session thì đọc thẳng `SKILL.md`. Không thấy thì chỉ README rồi dừng. Không đọc cookie trình duyệt, không dùng nguồn cần credit.
  - **Duyệt 1, 2, 3** đúng nội dung mục 4 của thiết kế. Mở lại nguồn và kiểm số liệu xong trước Duyệt 2.
  - **Ghi duyệt trước:** Duyệt 1 cho `idea`, Duyệt 2 cho `script`. Lúc Duyệt 2 xong, mỗi tập ghi `decision_log` với `category: "approval_policy"`, trích lời người dùng, nêu đúng hai bước `scene_plan` và `assets`. `publish` vẫn gate. Người dùng không duyệt bài nào thì bài đó không có mục này.
  - **`brief.metadata`:** `batch`, `visual_mode: "svg-2d"`, `target_duration_sec: 60`, `voice_provider`, `voice`, `bgm_mood: "cuu-ho" | "hang-khong"`.
  - **Tự kiểm** 5 mục của thiết kế, tối đa 2 vòng sửa. Hai lệnh máy:

```bash
ffmpeg -hide_banner -i <final.mp4> -vf "freezedetect=n=-60dB:d=2,blackdetect=d=0.3:pix_th=0.10" -an -f null -
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate:format=duration -of json <final.mp4>
```

    Có dòng `freeze_start` hoặc `black_start` thì mở khung đó xem trước khi kết luận.
  - **Khác nhau:** trước khi dựng, ghi 4 điều (cảnh mở, thứ tự cỡ cảnh, bối cảnh chính, cách kết) của tập này và 3 tập gần nhất vào `plan.md`; trùng từ hai điều thì đổi.
  - **Hỏng, dừng lô, làm tiếp:** đúng mục 7 của thiết kế. Làm tiếp thì đọc `plan.md` rồi checkpoint của tập đang dở.
  - **Sau Duyệt 3:** chuyển hình và cảnh mới của tập vào kho, cập nhật `LIBRARY.md` và danh sách trong test, chạy test node + `tsc`. Chỉ commit khi người dùng bảo.
- [x] **Step 4:** `lo-video.md` chỉ gồm `description`, một câu về hai dạng lệnh với `$ARGUMENTS`, và "làm theo `skills/pipelines/storytelling-shorts/batch-director.md`". Thêm ba đường dẫn vào `.gitignore` rồi mới chép file.
- [x] **Step 5: Chạy toàn bộ khối test. Commit** — `feat(storytelling): add /lo-video for monthly batches`

### Task 7: Lô thử, đề tài và kịch bản

Làm bằng chính `/lo-video 3 2027-01`. Không sửa code ở task này; hướng dẫn sai chỗ nào thì sửa `batch-director.md` và ghi lại lý do.

- [x] **Step 1:** Chạy research thật bằng cả ba skill, lập bảng 3 đề tài và 1 dự phòng.

> **DỪNG 3 (Duyệt 1).** Đưa bảng đề tài.

- [x] **Step 2:** Viết 3 kịch bản, mở lại từng nguồn.

> **DỪNG 4 (Duyệt 2).** Đưa 3 kịch bản và chi phí giọng (VoiceStudio: 0).

### Task 8: Lô thử, dựng 3 tập

- [x] **Step 1:** Dựng tập 1 trọn vẹn. Ghi giờ bắt đầu và kết thúc từng bước vào `plan.md`.
- [ ] **Step 2 (bỏ qua, người dùng chọn "Làm nốt ở đây"; chưa kiểm chứng):** Giữa tập 2, sau bước `assets`, dừng hẳn và nhờ người dùng mở session mới gõ `/lo-video 2027-01`. Kiểm: làm tiếp đúng bước dở, tập 1 không bị làm lại, giọng tập 2 không bị tạo lại.
- [x] **Step 3:** Xong tập 2 và 3, đủ thumbnail và gói đăng.

> **DỪNG 5 (Duyệt 3).** Gửi 3 video kèm danh sách nghi ngờ.

- [x] **Step 4:** Tập được duyệt thì chuyển hình và cảnh vào kho. Chạy toàn bộ khối test.
- [x] **Step 5:** Ghi vào `docs/HANDOFF.md`: thời gian mỗi tập, lỗi gặp, bước còn làm tay, và khuyến nghị nên chạy lô 10, 20 hay 30.
- [x] **Step 5b (người dùng thêm 2026-12-25):** `/batdau` cho người mới chọn làm 1 video hay làm nhiều video; nhiều video thì đi theo `batch-director.md`.
- [x] **Step 6: Commit** — `docs: hand off the batch Shorts pilot`
- [ ] **Step 7:** Một reviewer độc lập đọc toàn bộ nhánh so với thiết kế và mục Review Focus. Sửa lỗi thật, chạy lại test. Không push, không merge: hỏi người dùng.
