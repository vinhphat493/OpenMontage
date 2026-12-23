# svg-video-studio: skill làm video SVG 9:16 cho Claude Code

Skill này là quy trình làm "Hoạt hình 2D": phim ngắn kiểu hoạt hình truyền hình, có nhân vật đi, ngồi,
diễn và nói, vẽ hoàn toàn bằng code. Kho nhân vật và bối cảnh: `skills/svg-2d/SKILL.md`.
Nội dung skill viết bằng tiếng Anh để agent làm theo chính xác nhất; chữ trên video vẫn là tiếng Việt.

## Cài vào repo
1. Giải nén `svg-video-studio.zip` vào `<repo>\.claude\skills\` để có `<repo>\.claude\skills\svg-video-studio\SKILL.md`
2. Mở lại Claude Code trong repo. Gõ `/skills` để thấy `svg-video-studio` trong danh sách.
3. Máy cần: Node.js 20+, ffmpeg, Python 3 + numpy (lệnh cài cho Windows ở `references/layout-text-render.md`).

## Cách nhờ Claude Code
- "Làm Short 45 giây: cậu học sinh quên ô, bà cụ hàng xóm cho mượn"
- "Làm cảnh 6 giây: hai nhân vật mới ngồi nói chuyện trên ghế, ngoài trời mưa"
- "Làm video kể chuyện có thật về cuộc giải cứu đội bóng Thái Lan trong hang"
Claude sẽ nhắc lại yêu cầu, viết timeline và kịch bản có nguồn, tạo giọng đọc bằng `voicestudio_tts`
local ($0), rồi dựng cảnh, kiểm tra ảnh tĩnh, render và chuẩn hoá âm lượng.

## Trong folder
- `SKILL.md`: quy trình và luật bắt buộc
- `references/`: vẽ nhân vật mới, chuyện có thật, mẫu kịch bản có nguồn, cài đặt và render
- `scripts/`: công cụ âm thanh local tuỳ chọn (`make_sfx.py`, `finalize.py`)
- `examples/`: kịch bản và timeline mẫu đã làm
