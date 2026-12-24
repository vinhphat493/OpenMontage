# HANDOFF (2026-12-24)

Chỉ ghi điều chưa có trong code, `CLAUDE.md` và `docs/superpowers/`. Xong việc nào thì sửa file này.

## Trạng thái plan (đừng tin ô `- [ ]`, chưa plan nào được tick)
- **Đã vào `origin/main`:** `cartoon3d-engine-v2`, `cartoon3d-engine-v3`, `phase2-implementation`, `svg-2d-pipeline-uplift`; `moc0-spike-report` là báo cáo.
- **Xong trên nhánh `feat/hoat-hinh-tv-2d`, chưa push, chưa vào `main`:** `hoat-hinh-tv-2d-moc-1`, `hoat-hinh-tv-2d-moc-2` (đã duyệt hình), `hoat-hinh-tv-2d-moc-3` Task 1 tới 4 (xóa bộ 2D cũ, nối "Hoạt hình 2D" vào pipeline, viết lại `svg-video-studio`).
- **Đang làm:** mốc 3 Task 5, tập chạy thử `projects/hoat-hinh-2d-tap-1` ("Bài văn tả bà"). Đã duyệt ý tưởng và kịch bản, đã có giọng đọc 49 giây; **bảng cảnh đang chờ duyệt**.
- **Tạm dừng:** "Video AI", mới có spec trên nhánh `feat/storytelling-ai-video`, chưa có plan.

## Việc tiếp theo
1. Chủ dự án duyệt bảng cảnh, rồi làm `assets`: vẽ 15 cảnh vào `projects/hoat-hinh-2d-tap-1/svg_episode/` (đã có `timeline.json`), chạy `still_sheet`, dừng chờ duyệt.
2. `edit`, `compose`, `review`, rồi `publish` 2 bước (dừng chờ duyệt sau bước 1). Chỉ tạo file trên máy, không đăng.
3. Soi kỹ cảnh bà cụ chống gậy đi (s10): chưa từng xem lúc chuyển động.
4. Commit phần hướng dẫn sửa trong lúc chạy tập (`idea-director.md`, `scene-plan-director.md`, `storytelling-shorts.yaml`, đang để chưa commit), rồi Task 6: `/batdau`, test đầy đủ, một reviewer độc lập.
5. Không đổi hình ông gác ghi, cô bé, sân ga. Không push hay merge khi chưa được bảo.

## Lỗi đã gặp, cách không ăn thua
- Chạy 3 nhóm test hình cùng lúc: 1 lần hỏng ở bước đóng gói Remotion (nghi do chung cache webpack, chưa chứng minh). 2 nhóm lệch nhau 12 giây thì ổn.
- `test_svg_short_renderer.py` và `test_e2e_svg_short_smoke.py` phải chạy một mình. Test bị ngắt để lại `remotion-composer/projects/_svg_stage_*`, làm lượt sau báo hỏng oan.
- `test_e2e_cooking_short_916_svg_overlay_render` từng hỏng 1 lần rồi tự qua, chưa rõ nguyên nhân.
- Python hệ thống không có pytest: dùng `.venv/Scripts/python.exe`, kèm `PYTHONIOENCODING=utf-8` khi in tiếng Việt.
- `faster-whisper` chạy GPU từng đứng hơn 5 phút khi VoiceStudio đang mở (nghi do VRAM, chưa chứng minh). Dừng nó rồi chạy CPU với `local_files_only=True` thì xong trong chưa tới 2 phút.
- Thumbnail Shorts 9:16 là đúng, đừng đổi mặc định sang 16:9.

## Phải chạy trên máy của chủ dự án
- Test hình và render Remotion; giọng đọc (VoiceStudio), ảnh/clip (`muse2api`), 3D cần GPU.
- `tests/fixtures/tv_station/render.py` cần `projects/ga-may-demo/audio/voice.wav`, file này không có trong git.
- `.superpowers/sdd/2026-12-24-hoat-hinh-tv-2d-moc-2/` không có trong git: `snap.mjs` so hình đã duyệt với `snap-before2.txt`, `sheet.py` chụp nhanh từng cảnh.
