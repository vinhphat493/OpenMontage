# HANDOFF (2026-12-25)

Chỉ ghi điều chưa có trong code, `CLAUDE.md` và `docs/superpowers/`. Xong việc nào thì sửa file này.

## Trạng thái plan (đừng tin ô `- [ ]`, chưa plan nào được tick)
- **Đã vào `origin/main`:** `cartoon3d-engine-v2`, `cartoon3d-engine-v3`, `phase2-implementation`, `svg-2d-pipeline-uplift`; `moc0-spike-report` là báo cáo.
- **Đã merge `feat/hoat-hinh-tv-2d` vào `main` ngày 2026-12-25:** `hoat-hinh-tv-2d-moc-1`, `hoat-hinh-tv-2d-moc-2`, `hoat-hinh-tv-2d-moc-3` (bộ 2D cũ đã xóa, "Hoạt hình 2D" chạy được trong pipeline và `/batdau`). Tập chạy thử "Bài văn tả bà" đã xong: `output/hoat-hinh-2d-tap-1/` (video, thumbnail, gói đăng; không có trong git, chưa đăng YouTube).
- **Đã vào `origin/main` ngày 2026-12-25:** `2026-12-25-short-theo-lo` (`/lo-video`, làm Short theo lô). Lô thử 3 tập đã được duyệt, chưa đăng YouTube. Riêng plan này có tick ô, tin được.
- **Tạm dừng:** "Video AI", mới có spec trên nhánh `feat/storytelling-ai-video`, chưa có plan.

## Việc tiếp theo
1. Chủ dự án nghe lại tập 1 ở giây 7 (chữ "ạ") và giây 9 ("mười năm"): Whisper nghe không chắc.
2. Đăng 3 tập của lô 2027-01 (`output/2027-01-0*/`). Nghe lại trước khi đăng, Whisper nghe không chắc: tập 1 giây 21-23 ("túi khí", "tối đen"), tập 3 giây 38-52 ("nấc", "va chạm", "hỏng").
3. Lô kế: 10 tập. Tới tập 2 thì mở phiên mới gõ `/lo-video <lô>` để thử làm tiếp.
4. Sửa `WorldMap` phẳng trước khi làm chuyện Mexico tới quần đảo Marshall, và cách đọc `700.000` (chi tiết ở mục dưới).
5. Không đổi hình ông gác ghi, cô bé, sân ga.

## Lô thử `/lo-video` tháng 2027-01 (3 tập, 2026-12-25)

**Khuyến nghị: lô kế làm 10 tập, chưa nên 20 hay 30.** Mới có số đo của 3 tập, và việc nối phiên chưa thử được (xem dưới).

| | Tập 1 | Tập 2 | Tập 3 |
|---|---|---|---|
| Độ dài | 67 giây | 69 giây | 64 giây |
| Vẽ 16 cảnh, sửa 2 lượt | 9 phút | 8 phút | 11 phút |
| Đọc giọng (VoiceStudio) | 20 phút, trong đó 13 phút chờ nạp mô hình | 8 phút | 8 phút |
| Render, trộn âm, ảnh bìa, gói đăng | 8 phút | 8 phút | 4 phút |

- Từ lúc duyệt kịch bản tới tập cuối: 63 phút cho 3 tập, kể cả lúc chờ người dùng. Tức khoảng 20 phút một tập nhờ vẽ tập sau trong lúc đọc giọng tập trước. 10 tập ước chừng 3,5 giờ máy chạy, chưa tính chọn đề tài và viết kịch bản. Chi phí: 0 credit.
- **Chưa kiểm chứng: làm tiếp ở phiên mới.** Người dùng bỏ qua phép thử. Checkpoint chỉ đúng bước kế, nhưng chưa phiên mới nào chạy `/lo-video 2027-01` thật. Lô sau hãy thử sớm, ngay ở tập 2.
- **Cả ba tập đều quá 60 giây** vì tính theo 3,27 chữ/giây. Đo lại ba bài: 2,84-3,06. Hướng dẫn đã sửa thành 2,9 (60 giây khoảng 175 chữ).

Lỗi đã gặp:
- VoiceStudio ngắt giữa số hiệu "bốn hai một" gần nửa giây. Đã cắt khoảng lặng trong file, không đọc lại.
- Chạy Whisper (CPU) cùng lúc với render thì cả hai chậm hẳn, có lần đứng quá 5 phút. Chạy lần lượt.
- Cảnh không dùng `Shot` phải tự bọc `<svg viewBox="0 0 1080 1920">`, không thì ra hình đen.
- `Shot` truyền giờ của cả phim vào `set`, nên cảnh cuộn nền theo `t` phải lặp vòng, không thì trôi mất.
- `scene_plan` không nhận loại cảnh `infographic`; dùng `diagram`.
- `700.000` bị đọc thành "bảy trăm phẩy không không không" (`tools/audio/tts_normalizer_vi.py`), chưa sửa. Tạm viết "bảy trăm nghìn".
- `hook_scorer` chấm mọi hook chuyện có thật là "WEAK": bộ công thức của nó dành cho video tiền bạc, công việc.

Lỗi nhỏ reviewer cuối nhánh tìm ra, chưa sửa:
- `caption_words`: số đọc là "năm" đứng cạnh chữ "năm" ("ngày 5 tháng 5 năm 2010") thì phụ đề lệch một hai chữ. Không mất chữ.
- `expand_numbers` chưa tách ngày có gạch chéo và giờ kiểu `14h30`. Bài có nhiều chỗ như vậy sẽ rơi về chia đều thời gian.
- `WorldMap` phẳng bị cắt ở kinh tuyến 180: chuyện Mexico tới quần đảo Marshall phải dùng `globe`, hoặc sửa trước. `circles[].label` không được vẽ; tên nước sai ở `highlight` thì im lặng bỏ qua.
- Tàu dài (`titanic`, `recovery-carrier`) quay mũi về máy quay thì méo vọt ra ngoài khung. Truyền `persp={900}` như `heroes.tsx`.
- `Stopwatch`: `t` bằng hoặc quá `max` thì vòng màu biến mất hoặc sai.
- `/batdau` gọi `python` trần, không phải `.venv`; Ubuntu mới cài không có lệnh `python`.

Bước còn làm tay, xếp theo đáng tự động hoá trước:
1. Nối các bước của một tập (ghi checkpoint, trộn âm, kiểm bản cuối, gói đăng): ba file tạm khoảng 130 dòng ở `.superpowers/sdd/2026-12-25-short-theo-lo/` (`stages.py`, `build.py`, `ep.py`), không có trong git. Phiên sau không có chúng thì phải viết lại.
2. Vẽ hình riêng cho từng chuyện. Kho đã có thêm đáy biển, buồng lái, sông, đất cắt lớp, công tắc và 10 cảnh.
3. Nghe lại bằng tai những chữ Whisper nghe không chắc.

## Điểm yếu còn lại của "Hoạt hình 2D"
- Đang ngồi mà tay rời đùi thì lộ đầu gối tròn. Người ngồi không quay đầu được, phải đổi cả người sang `view` khác.
- Phụ đề: `caption_words.py` tự ngắt cụm ở cuối câu và giữ liền ngày tháng, từ ghép. Tập làm trước 2026-12-25 vẫn còn vắt qua hai câu.
- Cậu học sinh đeo cặp trong mọi cảnh, kể cả ngồi ở nhà: cặp vẽ liền với thân.

## Góp ý nhỏ của reviewer mốc 3, chưa sửa
- `assets-director.md`: "không ai ngoài `speaker` há miệng" là sai với mặt `happy`, `surprised` (hai mặt này vẽ miệng mở). Ý đúng: chỉ `speaker` nhép theo lời.
- `scene-plan-director.md`, `skills/svg-2d/SKILL.md`: chưa ghi bóng người thật (`man`, `woman`, `child`) không bao giờ là `speaker`, và tạo dáng bằng `PEOPLE.man.body` / `.rest`.
- `skills/core/youtube-packaging.md`: chạy riêng lẻ thì chưa biết `svg-2d` lấy nền thumbnail từ phim, không dùng `muse2api_image`.
- `video-reference-analyst.md`: gặp video mẫu là biểu đồ, bản đồ thì nên gợi ý pipeline `animated-explainer` thay vì chỉ báo không làm được.

## Lỗi đã gặp, cách không ăn thua
- Chạy 3 nhóm test hình cùng lúc: 1 lần hỏng ở bước đóng gói Remotion (nghi do chung cache webpack, chưa chứng minh). 2 nhóm lệch nhau 12 giây thì ổn.
- `test_svg_short_renderer.py` và `test_e2e_svg_short_smoke.py` phải chạy một mình. Test bị ngắt để lại `remotion-composer/projects/_svg_stage_*`, làm lượt sau báo hỏng oan.
- `test_e2e_cooking_short_916_svg_overlay_render` từng hỏng 1 lần rồi tự qua, chưa rõ nguyên nhân.
- Chạy cả bộ test trên Windows có 23 lỗi có sẵn, không phải do `svg-2d`: 5 cái ở `tests/tools/test_subtitle_doubao.py` (đọc file thiếu `encoding="utf-8"`, đặt `PYTHONUTF8=1` là qua); 18 cái ở `tests/contracts/` (`test_chart_caption_band_render`, `test_cinematic_cut_grade_render`, `test_kpi_grid_value_format_contract`, `test_line_chart_x_axis_contract`) vì gọi `npx` trần, Windows cần `npx.cmd`. Đã chạy thử với `npx.cmd`: qua hết.
- Python hệ thống không có pytest: dùng `.venv/Scripts/python.exe`, kèm `PYTHONIOENCODING=utf-8` khi in tiếng Việt.
- `faster-whisper` chạy GPU từng đứng hơn 5 phút khi VoiceStudio đang mở (nghi do VRAM, chưa chứng minh). Dừng nó rồi chạy CPU với `local_files_only=True` thì xong trong chưa tới 2 phút.
- Thumbnail Shorts 9:16 là đúng, đừng đổi mặc định sang 16:9.

## Phải chạy trên máy của chủ dự án
- Test hình và render Remotion; giọng đọc (VoiceStudio), ảnh/clip (`muse2api`), 3D cần GPU.
- `tests/fixtures/tv_station/render.py` cần `projects/ga-may-demo/audio/voice.wav`, file này không có trong git.
- `.superpowers/sdd/2026-12-24-hoat-hinh-tv-2d-moc-2/` không có trong git: `snap.mjs` so hình đã duyệt với `snap-before2.txt`, `sheet.py` chụp nhanh từng cảnh.
- `.superpowers/sdd/2026-12-24-hoat-hinh-tv-2d-moc-3/` không có trong git: `final.py` dựng lại bản cuối tập 1, `thumb.py` làm lại thumbnail, `voice.py` đọc lại giọng.
