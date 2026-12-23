# HANDOFF (2026-12-24)

Chỉ ghi điều chưa có trong code, `CLAUDE.md` và `docs/superpowers/`. Xong việc nào thì sửa file này.

## Trạng thái plan (đừng tin ô `- [ ]`, chưa plan nào được tick)
- **Đã vào `origin/main`:** `cartoon3d-engine-v2`, `cartoon3d-engine-v3`, `phase2-implementation`, `svg-2d-pipeline-uplift`; `moc0-spike-report` là báo cáo.
- **Đã code xong, chưa vào `main`:** `hoat-hinh-tv-2d-moc-1` (đã duyệt hình), `hoat-hinh-tv-2d-moc-2` (đã review, **chờ duyệt bảng hình**). Nhánh `feat/hoat-hinh-tv-2d`.
- **Tạm dừng:** "Video AI", mới có spec trên nhánh `feat/storytelling-ai-video`, chưa có plan.
- **Sẽ bị thay thế:** phần bộ hình 2D cũ trong `svg-2d-pipeline-uplift`; phần vỏ và renderer vẫn giữ.

## Việc tiếp theo
1. Chủ dự án duyệt bảng hình mốc 2 (tạo lại: `.venv/Scripts/python.exe tests/fixtures/tv_library/board.py`).
2. Render một clip ngắn có nhân vật mới đi, ngồi, nói. Tới giờ mới xem ảnh tĩnh, chưa xem video.
3. Viết plan mốc 3 theo mục 6 của spec `2026-12-23-hoat-hinh-tv-2d-design.md`, rồi mới xóa bộ cũ.
4. Hình ông gác ghi, cô bé, sân ga đã duyệt: không được đổi khi làm mốc 3.

## Lỗi đã gặp, cách không ăn thua
- Chạy 3 nhóm test hình cùng lúc: 1 lần hỏng ở bước đóng gói Remotion (nghi do chung cache webpack, chưa chứng minh). 2 nhóm lệch nhau 12 giây thì ổn.
- `test_svg_short_renderer.py` và `test_e2e_svg_short_smoke.py` phải chạy một mình. Test bị ngắt để lại `remotion-composer/projects/_svg_stage_*`, làm lượt sau báo hỏng oan.
- `test_e2e_cooking_short_916_svg_overlay_render` từng hỏng 1 lần rồi tự qua, chưa rõ nguyên nhân.
- Python hệ thống không có pytest: dùng `.venv/Scripts/python.exe`, kèm `PYTHONIOENCODING=utf-8` khi in tiếng Việt.
- Thumbnail Shorts 9:16 là đúng, đừng đổi mặc định sang 16:9.

## Phải chạy trên máy của chủ dự án
- Test hình và render Remotion; giọng đọc (VoiceStudio), ảnh/clip (`muse2api`), 3D cần GPU.
- `tests/fixtures/tv_station/render.py` cần `projects/ga-may-demo/audio/voice.wav`, file này không có trong git.
- `.superpowers/sdd/2026-12-24-hoat-hinh-tv-2d-moc-2/` không có trong git: `snap.mjs` so hình đã duyệt với `snap-before2.txt`, `sheet.py` chụp nhanh từng cảnh.
