# HANDOFF (2026-12-25)

Chỉ ghi điều chưa có trong code, `CLAUDE.md` và `docs/superpowers/`. Xong việc nào thì sửa file này.

## Trạng thái plan (đừng tin ô `- [ ]`, chưa plan nào được tick)
- **Đã vào `origin/main`:** `cartoon3d-engine-v2`, `cartoon3d-engine-v3`, `phase2-implementation`, `svg-2d-pipeline-uplift`; `moc0-spike-report` là báo cáo.
- **Đã merge `feat/hoat-hinh-tv-2d` vào `main` ngày 2026-12-25:** `hoat-hinh-tv-2d-moc-1`, `hoat-hinh-tv-2d-moc-2`, `hoat-hinh-tv-2d-moc-3` (bộ 2D cũ đã xóa, "Hoạt hình 2D" chạy được trong pipeline và `/batdau`). Tập chạy thử "Bài văn tả bà" đã xong: `output/hoat-hinh-2d-tap-1/` (video, thumbnail, gói đăng; không có trong git, chưa đăng YouTube).
- **Đang làm trên nhánh `feat/short-theo-lo`:** `2026-12-25-short-theo-lo` (làm Short theo lô), thiết kế đã duyệt, chưa viết code. Riêng plan này có tick ô, tin được. Prompt để chạy: `docs/superpowers/plans/2026-12-25-short-theo-lo-prompt.md`.
- **Tạm dừng:** "Video AI", mới có spec trên nhánh `feat/storytelling-ai-video`, chưa có plan.

## Việc tiếp theo
1. Chủ dự án nghe lại tập 1 ở giây 7 (chữ "ạ") và giây 9 ("mười năm"): Whisper nghe không chắc.
2. Không đổi hình ông gác ghi, cô bé, sân ga.

## Điểm yếu còn lại của "Hoạt hình 2D"
- Đang ngồi mà tay rời đùi thì lộ đầu gối tròn. Người ngồi không quay đầu được, phải đổi cả người sang `view` khác.
- Phụ đề gom chữ theo số từ, nên hay vắt qua hai câu hoặc hai cảnh ("rồi. Sáng hôm sau,"). `CaptionOverlay` đã nhận `pageBreakAfter` trên từng từ, chưa ai đặt nó cho svg-2d.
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
