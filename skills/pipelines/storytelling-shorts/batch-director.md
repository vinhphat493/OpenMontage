# Batch Director: làm Short theo lô

Dùng cho lệnh `/lo-video`. Mỗi tập là một project `storytelling-shorts` / `svg-2d` bình thường: làm từng bước theo đúng director của bước đó. File này chỉ nói phần khác khi làm nhiều tập. Không viết chương trình điều phối.

Người dùng chỉ có ba lần duyệt: đề tài, kịch bản, video cuối. Từ lúc duyệt kịch bản tới video cuối không ai phải ngồi canh.

## 1. Đọc lệnh

| Gõ | Nghĩa là |
|---|---|
| `/lo-video 10 2027-01` | Lô mới: 10 tập cho tháng 1/2027 |
| `/lo-video 2027-01` | Làm tiếp lô đó, xem mục 8 |
| `/lo-video 2027-01-b` | Làm tiếp lô thứ hai của tháng đó |

- Thiếu, sai dạng (`<số nguyên dương> <YYYY-MM>` để lập lô, `<YYYY-MM>` hoặc `<YYYY-MM>-b` để làm tiếp), hoặc chưa có lô tháng đó để làm tiếp: hỏi lại, đừng đoán.
- Kiểm tra `batches/<lô>/plan.md` trước khi ghi bất cứ thứ gì. Đã có mà lệnh kèm số lượng thì **không ghi đè**: nói lô đó đang tới đâu, rồi hỏi làm tiếp hay lập lô khác tên `2027-01-b`.
- `<lô>` là `2027-01` hoặc `2027-01-b`, dùng cho tên thư mục, tên project và `brief.metadata.batch`.

## 2. Bảng của lô

`batches/<lô>/plan.md` là nơi duy nhất ghi tiến độ, cả người và máy cùng đọc. Kịch bản ở `batches/<lô>/kich-ban/<NN>-<slug>.md`, project ở `projects/<lô>-<NN>-<slug>/`. `batches/` không vào git.

`plan.md` gồm: các lựa chọn chung (giọng, số credit đã duyệt nếu có), bảng đề tài, đề tài dự phòng, và mỗi tập một mục "Khác nhau" (mục 6). Mỗi dòng của bảng có: số thứ tự, ngày đăng, loại, tiêu đề, hook, số liệu chính kèm link nguồn, lý do chọn, lấy từ kho hay mới, trạng thái, ghi chú.

| Trạng thái | Khi nào |
|---|---|
| `chờ duyệt đề tài` | Đã vào bảng, chưa qua Duyệt 1 |
| `chờ duyệt kịch bản` | Đề tài đã duyệt, kịch bản chưa |
| `đã duyệt` | Kịch bản đã duyệt, chờ dựng |
| `đang làm` | Đang dựng. Mỗi lúc chỉ một tập |
| `chờ xem` | Qua hết tự kiểm, chờ Duyệt 3 |
| `xong` | Người dùng duyệt video cuối |
| `hỏng` | Không qua tự kiểm sau 2 vòng, ghi lý do ở cột ghi chú |

Đổi trạng thái ngay lúc việc xảy ra, không để dồn: máy có thể tắt bất cứ lúc nào.

## 3. Chọn đề tài

**Tìm ba skill `last30days`, `yt-viral`, `yt-plan`.** Có trong danh sách skill của session thì gọi. Không có thì tìm `<tên>/SKILL.md` trong `~/.claude/skills`, `.claude/skills`, `../.claude/skills` và đọc thẳng file. Vẫn thiếu cái nào thì chỉ mục 1 của `README.md` để cài rồi dừng, không thay bằng tìm kiếm thường.

Làm theo thứ tự:

1. **Kho sẵn có:** `batches/kich-ban/` (không có thì bỏ qua, chọn đề tài mới hết). Loại bài đã làm: các lô trong `batches/`, các tập trong `output/`, và Chile 33, Hudson 1549.
2. **`yt-viral`:** gom video công khai của các kênh cùng thể loại bằng `yt-dlp`, ít nhất 4 video mỗi kênh. Kết quả cho biết kiểu chuyện và kiểu tiêu đề đang ăn. Không chép tiêu đề hay kịch bản.
3. **`last30days`:** tìm chuyện có thật đang được nhắc lại (tin mới, ngày kỷ niệm, phim mới) để chọn góc kể và ngày đăng.
4. **Chấm:** ưu tiên đề tài có bằng chứng ở bước 2 hoặc 3, có ít nhất 2 nguồn độc lập cho dữ kiện chính, dựng được bằng hình có trong `skills/svg-2d/LIBRARY.md` hoặc chỉ thiếu ít.
5. **`yt-plan`:** xếp ngày đăng, xen kẽ các loại. Skill này khuyên 3 video mỗi tuần: nhắc một dòng, không tự giảm số lượng.

Giới hạn:
- Không đọc cookie trình duyệt. Không dùng nguồn cần credit: bỏ qua và ghi lại đã bỏ nguồn nào.
- `last30days` có thể đã lưu cookie từ lần cài trước. Luôn chạy với `LAST30DAYS_CONFIG_DIR` trỏ tới một thư mục trống, `REDDIT_BROWSER_CONSENT=false`, `EXCLUDE_SOURCES=x` và cờ `--no-browser-cookies`. Chạy từng lượt một: chạy song song dễ bị Reddit chặn.
- Skill đã cài mà nguồn của nó hỏng (bị chặn, lỗi mạng): thử lại một lần, rồi ghi rõ vào `plan.md` là không có dữ liệu. Nguồn hỏng không có nghĩa là không ai nhắc tới đề tài. Không bịa bằng chứng.
- Không chọn chuyện vi phạm pháp luật Việt Nam, gây sốc, hoặc phải tả cái chết mới hấp dẫn.
- Các câu hỏi của ba skill ("ship it, or change it?", hỏi giờ rảnh, hỏi video cũ) gộp vào ba lần duyệt dưới đây.

## 4. Ba lần duyệt

### Duyệt 1: đề tài

Thử giọng trước khi gửi, để không hỏng sau khi người dùng đã duyệt xong:

- **VoiceStudio:** `t = VoiceStudioTTS()`, rồi `t.check_ready()` và `t.ensure_clone_voice_profile(t.default_voice)`. Tắt, hoặc không có giọng đó, thì báo ngay trong bảng và chỉ mục 2 của `README.md`.
- **ElevenLabs**, khi người dùng chọn: hỏi `voice_id` ngay ở lần duyệt này. Chưa có `voice_id` thì chưa sang Duyệt 2.

Gửi bảng đề tài. Bảng phải đủ để bác một đề tài mà không cần mở file khác. Kèm dưới bảng:

- **Dự phòng:** 20% số lượng, làm tròn lên (3 tập thì 1, 10 tập thì 2), để thay đề tài không đủ nguồn.
- **Lựa chọn chung cho cả lô:** kiểu hình "Hoạt hình 2D"; giọng (VoiceStudio miễn phí, hoặc ElevenLabs tốn credit); nhạc nền; bộ dựng Remotion, nói rõ còn có HyperFrames và vì sao không chọn.
- **Chi phí dự kiến:** 0 credit với VoiceStudio.

Rồi dừng, chờ trả lời. Được duyệt thì đổi trạng thái sang `chờ duyệt kịch bản`.

### Duyệt 2: kịch bản

Trước khi gửi, với **mọi** bài, kể cả bài lấy từ kho:

- Mở lại từng nguồn và thấy đúng từng số, ngày, tên. Dữ kiện chính cần 2 nguồn độc lập. Không đủ nguồn thì thay bằng đề tài dự phòng và nói rõ đã thay.
- Viết theo `script-director.md`: chấm 3 hook, khai `say` và `compounds`. Cùng dạng với bài trong kho: hook, lời đọc từng cảnh, hình dự kiến, bảng nguồn. Đầu file ghi số giây ước tính và những thứ phải vẽ mới.
- Dài 45-60 giây. Ngắn hơn thì thêm chi tiết có nguồn, không kéo chậm giọng. Đếm số chữ của **chữ đọc** (sau `spoken_text` và `normalize_for_tts`), chia 2,9: đó là tốc độ đo thật của giọng `Quang-Toan` trên ba bài dài hơn 60 giây, tức 60 giây khoảng 175 chữ. Giọng khác thì đo lại từ tập đầu. Ngày tháng đầy đủ đọc mất 3-4 giây, nên để trên thẻ hình.

Gửi một bảng tóm tắt (hook, số giây, thứ phải vẽ mới) và đường dẫn từng file. Người dùng sửa thẳng trong file hoặc nói trong chat đều được. Dùng ElevenLabs thì báo ở đây: tổng số ký tự của **chữ đọc** x 0,5, cộng 10% để đọc lại. Câu duyệt cho tổng credit này tính cho mọi lần gọi tới hết con số đó, không hỏi lại từng lần. Ghi con số vào `plan.md`, trừ dần sau mỗi lần gọi.

Luôn kèm câu này, vì người dùng cần biết mình đang duyệt gì: "Duyệt kịch bản cũng là cho tôi tự làm phần cảnh và hình. Bạn xem lại ở video cuối."

Rồi dừng, chờ trả lời. Duyệt được từng bài: bài nào duyệt rồi thì đổi sang `đã duyệt` và dựng trước.

### Duyệt 3: video cuối

Không đợi cả lô: tập nào xong thì đưa tập đó. Mỗi tập gồm đường dẫn video, thumbnail, tiêu đề, mô tả, độ dài, và những điều còn nghi ngờ (ví dụ "giây 12: Whisper nghe không chắc chữ Okene").

Bị yêu cầu sửa thì đổi tập đó về `đang làm`, ghi yêu cầu vào `plan.md`, rồi quay lại đúng bước liên quan, không làm lại cả tập.

## 5. Ghi duyệt trước

Duyệt 1 là câu duyệt của bước `idea`, Duyệt 2 là của bước `script`. Ngay sau Duyệt 2, mỗi bài được duyệt có một project và trong `decision_log` một mục:

- `category: "approval_policy"`, `user_approved: true`;
- `reason` trích nguyên lời người dùng và nêu đúng hai bước được duyệt trước: `scene_plan` và `assets`.

Có mục đó thì hai bước này ghi checkpoint `completed` với `human_approved=True` sau khi qua tự kiểm, không dừng. Bài chưa được duyệt thì không có mục này. `publish` vẫn là cổng thật: ghi `awaiting_human` và chờ Duyệt 3.

`brief.metadata` của mỗi tập:

| Khoá | Giá trị |
|---|---|
| `batch` | tên lô, ví dụ `"2027-01"`. `brief.metadata.batch` bật luật vẽ người thật của lô (`skills/svg-2d/SKILL.md`) |
| `visual_mode` | `"svg-2d"` |
| `target_duration_sec` | `60` |
| `voice_provider`, `voice` | theo Duyệt 1. Mặc định `"voicestudio"` và `VoiceStudioTTS().default_voice`, tức giọng đặt ở `VOICESTUDIO_VOICE_VI` trong `.env`. ElevenLabs thì là `voice_id` |
| `bgm_mood` | `"cuu-ho"` cho cứu hộ, lịch sử; `"hang-khong"` cho tai nạn máy bay, tàu vũ trụ, khoa học |

Không có thư mục nhạc đó trong `assets/bgm/` (máy mới, máy cloud) thì để `"none"` và báo ở Duyệt 1. Tiếng động tạo bằng `make_sfx.py`, không dùng file `temp_*`.

## 6. Dựng từng tập

Lần lượt từng tập, từ `scene_plan` tới gói đăng của `publish`. Chỉ một lệnh Remotion chạy mỗi lúc. Whisper chạy CPU khi VoiceStudio đang mở.

**Khác nhau.** Trước khi dựng, ghi vào `plan.md` bốn điều của tập này: cảnh mở, thứ tự cỡ cảnh, bối cảnh chính, cách kết. So với 3 tập gần nhất, trùng từ hai điều thì đổi. Dùng lại cảnh cũ được, nhưng phải đổi bố cục hoặc máy quay.

**Hình.** Tra `skills/svg-2d/LIBRARY.md` trước khi vẽ. Có rồi thì dùng, gần giống thì biến tấu. Nhân vật, bối cảnh, đồ vật mới để ở file riêng trong project, không viết lẫn trong file cảnh.

**Gói đăng.** Làm trước Duyệt 3. Thumbnail 9:16 lấy từ khung hình của tập, không dùng AI vẽ ảnh.

**Tự kiểm.** Chỉ được sang `chờ xem` khi qua cả 5 mục:

1. Mọi số, ngày, tên trong lời đọc và trên hình có dòng nguồn (đã mở nguồn trước Duyệt 2).
2. Whisper nghe lại giọng, khớp lời đọc. Lệch thì đọc lại; vẫn lệch thì ghi vào danh sách nghi ngờ. Đọc lại bằng ElevenLabs chỉ trong số credit đã duyệt.
3. Đã mở xem tờ ảnh nháp của mọi cảnh: không lệch khớp, không che chữ, chữ đọc được trên nền sáng.
4. Không có đoạn đứng yên, không có khung đen. Xem khung hình lấy đều trên bản cuối và chạy lệnh dưới. Có dòng `freeze_start` hoặc `black_start` thì mở khung đó xem rồi mới kết luận.
5. 1080x1920, 30fps, khoảng -14 LUFS (`finalize.py` in ra số đo).

```bash
ffmpeg -hide_banner -i <final.mp4> -vf "freezedetect=n=-60dB:d=2,blackdetect=d=0.3:pix_th=0.10" -an -f null -
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate:format=duration -of json <final.mp4>
```

Sửa tối đa 2 vòng mỗi tập. Vòng sửa theo yêu cầu ở Duyệt 3 không tính.

## 7. Khi hỏng

- Một tập không qua sau 2 vòng: ghi `hỏng` kèm lý do, làm tập kế. Không nộp như đã xong.
- **Dừng cả lô và báo** khi: không gọi được giọng đọc, hết dung lượng đĩa, 3 tập liên tiếp hỏng cùng lý do, hoặc lần gọi kế tiếp vượt số credit đã duyệt.
- Không tự đổi giọng. VoiceStudio tắt thì báo, để người dùng bật lên hoặc chọn ElevenLabs.

## 8. Làm tiếp

1. Đọc `plan.md`. Nói một câu: bao nhiêu tập xong, đang ở đâu, làm gì kế tiếp.
2. Có dòng `đang làm`: đọc các checkpoint trong `projects/<lô>-<NN>-<slug>/` và làm tiếp từ bước chưa `completed`. Giọng, ảnh, video đã có và dùng được thì giữ, không tạo lại.
3. Không có thì lấy tập `đã duyệt` đầu tiên. Tập `chờ xem` thì nhắc người dùng xem. Tập `xong` không đụng tới. Tập `hỏng` thì nhắc lý do và hỏi có làm lại không; đồng ý thì đổi về `đang làm`, đếm lại 2 vòng sửa.
4. Lô còn ở Duyệt 1 hoặc 2: gửi lại đúng bảng đó và chờ. Im lặng không phải là duyệt.

## 9. Sau Duyệt 3

Ghi checkpoint `publish` của tập được duyệt là `completed` với `human_approved=True`, kèm lời người dùng, và đổi trạng thái sang `xong`. Rồi mới đưa đồ mới của tập vào kho (repo công khai, ai cũng xem được):

- Nhân vật, bối cảnh, đồ vật: chuyển vào `remotion-composer/src/svg/tv/` hoặc `world/`. Vật chỉ có nghĩa trong một chuyện thì để lại trong project.
- Cảnh hoàn chỉnh: chép vào `remotion-composer/src/svg/world/scenes/`.
- Thêm một dòng cho mỗi thứ vào `LIBRARY.md` (tên, là gì, dùng ở tập nào) và vào danh sách hình trong test của bộ đó.
- Chạy `node --test "remotion-composer/src/svg/**/__tests__/*.test.*"` và `npx tsc --noEmit` trong `remotion-composer`.

Chỉ commit khi người dùng bảo. Skill này không đăng video lên đâu cả.
