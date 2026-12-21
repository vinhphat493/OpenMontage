# svg-video-studio: skill làm video SVG 9:16 cho Claude Code

Skill này gói lại cách làm 5 video thử trong kênh svg-research (khoa học "Nếu Trái Đất ngừng quay?",
chuyện có thật "33 thợ mỏ Chile", nhân vật "Mít vs Xoài", "Miếu Bông", "Tiệm bánh Tí và Na").
Nội dung skill viết bằng tiếng Anh để agent làm theo chính xác nhất; chữ trên video vẫn là tiếng Việt.

## Cài vào repo
1. Giải nén `svg-video-studio.zip` vào `<repo>\.claude\skills\` để có `<repo>\.claude\skills\svg-video-studio\SKILL.md`
2. Mở lại Claude Code trong repo. Gõ `/skills` để thấy `svg-video-studio` trong danh sách.
3. Máy cần: Node.js 20+, ffmpeg, Python 3 + numpy (lệnh cài cho Windows ở `references/layout-text-render.md`).

## Cách nhờ Claude Code
- "Làm Short Ziboo 60 giây: Nếu Mặt Trăng biến mất thì sao?"
- "Làm cảnh 6 giây: 2 nhân vật mới chơi đá cầu, có tiếng động"
- "Làm video kể chuyện có thật về cuộc giải cứu đội bóng Thái Lan trong hang"
Claude sẽ nhắc lại yêu cầu, viết timeline và kịch bản có nguồn, hỏi bạn trước mỗi lần tốn credit ElevenLabs,
rồi dựng cảnh, kiểm tra ảnh tĩnh, render và chuẩn hoá âm lượng.

## Trong folder
- `SKILL.md`: quy trình và luật bắt buộc
- `references/`: khoa học, chuyện có thật, nhân vật, âm thanh và ElevenLabs, cài đặt và render
- `templates/starter/`: dự án Remotion chạy được ngay (3 demo, khung xương nhân vật, bộ thành phần, công cụ âm thanh)
- `examples/`: kịch bản và timeline mẫu đã làm
