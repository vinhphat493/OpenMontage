# Prompt chạy plan "Short theo lô" ở session khác

Mở session mới tại `D:\Phat\Ferb-claude-code\openmontage-cooking` (không bật worktree), chọn model, dán nguyên khối dưới. Dùng lại đúng prompt này cho mọi session sau: nó tự tìm task còn dở.

```text
Làm tiếp plan docs/superpowers/plans/2026-12-25-short-theo-lo.md bằng cách native: dùng skill superpowers:executing-plans, tự làm từng task trong session này, không chia cho subagent. Chỉ gọi một reviewer độc lập ở bước cuối của Task 8.

Trước khi làm:
1. Đọc AGENT_GUIDE.md, rồi đọc hết plan và bản thiết kế docs/superpowers/specs/2026-12-25-short-theo-lo-design.md. Tôi đã duyệt cả hai.
2. Kiểm tra đang ở nhánh feat/short-theo-lo, ngay trong thư mục này, không tạo worktree.
3. Xem ô checkbox trong plan và git log để biết task nào còn dở. Nói cho tôi một câu: sẽ làm từ task nào.

Khi làm:
- Theo đúng thứ tự: viết test, thấy fail, viết code, thấy pass, commit. Xong bước nào thì đánh dấu ô đó trong plan và commit chung với task.
- Dừng ở mọi chỗ ghi "DỪNG" trong plan, gửi tôi thứ cần xem rồi chờ tôi trả lời. Ngoài các chỗ đó thì cứ làm tiếp, không cần hỏi.
- Plan sai so với code thật thì báo tôi trong một hai câu và đề xuất cách sửa. Không tự đổi thiết kế, không nới test cho qua.
- Cảnh nào render ra cũng phải tự mở ảnh xem trước khi báo xong.

Giới hạn:
- Không push, không merge khi tôi chưa bảo.
- Không gọi ElevenLabs, vidIQ hay API trả phí nào khi chưa báo số credit và tôi chưa đồng ý.
- Không xoá và không commit các file lạ đang có sẵn trong git status. Không commit kịch bản, nhạc, .env. Không in khoá API.
- Không sửa thư mục C:\Users\ADMIN\Downloads\handoff-claude-code, chỉ đọc và chép.

Trả lời tôi bằng tiếng Việt, ngắn, gạch đầu dòng, góp ý thẳng. Test fail hoặc bước nào bỏ qua thì nói rõ.
```

## Chọn model

| Phần | Gợi ý | Vì sao |
|---|---|---|
| Task 1, 2, 4, 5, 6 | Sonnet 5.6 | Plan đã ghi rõ tên hàm, test và giá trị |
| Task 3, 7, 8 | Opus 5.6 | Phải tự dàn cảnh, viết kịch bản và nhìn hình để sửa |

- Đổi model ở chỗ "DỪNG" hoặc sau một commit, đừng đổi giữa task.
- Đừng mở hai session cùng làm plan này: chúng sửa chung file.
