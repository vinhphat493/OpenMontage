# Thiết kế: Làm Short theo lô 10/20/30 video cho một tháng

- **Ngày:** 2026-12-25
- **Trạng thái:** Chờ duyệt
- **Cỡ việc:** Dự án, chia 3 mốc. Mốc nào cũng có thứ để xem.

Ký hiệu: **[Bạn chốt]** là điều chủ dự án đã nói. **[Tôi đề xuất]** là phần tôi tự quyết, chờ sửa hoặc đồng ý.

## 1. Mục đích

Kênh kể chuyện có thật, tiếng Việt, 9:16, hướng tới 1 Short mỗi ngày. Hiện mỗi video phải dừng 5 lần chờ duyệt, nên 30 video là 150 lần. Chủ dự án làm một mình vào ban đêm, cần đưa một con số rồi nhận về các video xong hẳn.

**Thành công là:** gõ một lệnh với số lượng và tháng, duyệt một bảng đề tài, sau đó duyệt các video cuối. Ở giữa không ai phải ngồi canh.

## 2. Phạm vi

**Làm**
- Một skill làm lô: chọn đề tài, research, kịch bản, giọng, hình, video, gói đăng. **[Bạn chốt]**
- Research bằng `last30days`, `yt-viral`, `yt-plan`. **[Bạn chốt]**
- Giọng `VoiceStudio`. **[Bạn chốt]**
- Nhân vật trộn bộ của OpenMontage và bộ `story-lib` của project research. **[Bạn chốt]**
- Nhạc nền dùng lại của project research. **[Bạn chốt]**
- Cảnh viết riêng cho từng tập. **[Bạn chốt]**

**Không làm**
- Không đăng lên YouTube. Skill chỉ tạo file trên máy.
- Không đổi cách làm từng video lẻ: vẫn đủ các lần duyệt như cũ.
- Không làm khuôn "kịch bản JSON đổ thẳng ra cảnh".
- Không chạy song song nhiều tập, không tự lên lịch chạy, không làm giao diện mới.
- Không thêm lựa chọn vào `/batdau`.

**Coi là hỏng dù chạy được**
- Hai tập trong lô có bố cục và thứ tự cảnh gần như nhau.
- Một con số trên màn hình hoặc trong lời đọc không có trong nguồn.
- Phụ đề hiện tên phiên âm ("San Hô-xê") thay vì tên thật ("San José").
- Một tập lỗi mà vẫn nộp như đã xong.
- Tốn tiền hoặc credit mà chưa báo.

## 3. Các cách đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| A. Khối sẵn cho cảnh phụ, cảnh chính viết riêng | Càng về sau càng đỡ việc | Các tập đầu vẫn chậm |
| **B. Vẽ riêng từng tập (chủ dự án chọn)** | Các tập ít giống nhau nhất | Tập 30 vẫn tốn công như tập 1 |
| C. Một khuôn chung cho mọi tập | Nhanh nhất | Các tập dễ giống nhau, đúng kiểu nội dung hàng loạt mà YouTube có thể tắt kiếm tiền |

"Vẽ riêng" là **cảnh, bố cục và máy quay** của từng tập. Người, xe, tàu, máy bay, bản đồ đã có trong kho thì gọi ra dùng, không vẽ lại.

## 4. Người dùng thấy gì

```text
/lo-video 10 2027-01
      │
      ▼
[1] Research và chọn đề tài
      │
      ▼
[DUYỆT 1] Bảng đề tài ──── bạn gạch, đổi, hoặc đồng ý
      │
      ▼
[2] Lần lượt từng tập: kịch bản → giọng → cảnh → render → tự kiểm → gói đăng
      │        (tập lỗi: đánh dấu, làm tập kế)
      ▼
[DUYỆT 2] Danh sách video cuối ──── duyệt hoặc yêu cầu sửa từng tập
```

- `/lo-video 2027-01` không kèm số lượng: làm tiếp lô đang dở.
- Duyệt 2 không cần đợi cả lô. Tập nào xong thì xem được tập đó.

### Bảng đề tài (Duyệt 1)

Mỗi dòng gồm: ngày đăng, loại (cứu hộ, tai nạn, khoa học, lịch sử), tiêu đề, hook, số liệu chính kèm link nguồn, lý do chọn, lấy từ kho hay mới.

Kèm bên dưới bảng:
- Đề tài dự phòng, bằng 20% số lượng, làm tròn lên (3 video thì 1, 10 video thì 2). Duyệt cùng lúc, để thay khi một đề tài không đủ nguồn.
- Các lựa chọn chung cho cả lô: kiểu hình "Hoạt hình 2D", giọng, Remotion (có nêu HyperFrames theo luật của `AGENT_GUIDE.md`), nhạc.
- Chi phí dự kiến.

Vì không còn bước duyệt kịch bản, bảng này phải đủ để bác một đề tài mà không cần mở file khác.

### Danh sách video cuối (Duyệt 2)

Mỗi tập: đường dẫn video, thumbnail, tiêu đề, mô tả, độ dài, và những điều tự kiểm còn nghi ngờ (ví dụ "giây 12: Whisper nghe không chắc chữ 'Okene'").

Yêu cầu sửa thì quay lại đúng bước liên quan của tập đó, không làm lại cả tập.

## 5. Chọn đề tài

**[Tôi đề xuất]** Thứ tự làm:

1. **Kho sẵn có:** 30 kịch bản đã có nguồn trong `kich-ban/`. Bài đã làm thì loại, kể cả Chile 33, Hudson 1549 và các tập trong `output/`.
2. **`yt-viral`:** gom video công khai của các kênh cùng thể loại bằng `yt-dlp`, ít nhất 4 video mỗi kênh, xếp theo số lần vượt trung vị của chính kênh đó. Kết quả cho biết kiểu chuyện và kiểu tiêu đề đang ăn, không dùng để chép.
3. **`last30days`:** tìm chuyện có thật đang được nhắc lại (tin mới, ngày kỷ niệm, phim mới) để chọn góc kể và ngày đăng.
4. **Chấm và chọn:** ưu tiên bài có bằng chứng ở bước 2 hoặc 3, có ít nhất 2 nguồn độc lập cho dữ kiện chính, dựng được bằng hình đang có hoặc chỉ thiếu ít.
5. **`yt-plan`:** xếp lịch, xen kẽ các loại. Skill này vốn khuyên 3 video mỗi tuần; số lượng do người dùng đặt nên chỉ nhắc một dòng, không tự giảm.

Quy tắc:
- Không trùng đề tài với các lô trước và các tập đã làm.
- Kịch bản có sẵn vẫn phải mở lại nguồn để kiểm, vì có bài chỉ dựa vào một trang.
- Không chọn chuyện vi phạm pháp luật Việt Nam, gây sốc, hoặc phải tả cái chết mới hấp dẫn.
- Chỉ dùng nguồn miễn phí. Nguồn nào của `last30days` cần credit thì bỏ qua và ghi lại. Không đọc cookie trình duyệt.
- Ba skill nằm ở `D:\Phat\Ferb-claude-code\.claude\skills\`, ngoài repo này. Skill lô đọc từ đó, không chép vào repo. Câu hỏi "ship it, or change it?" ở cuối các skill đó gộp vào hai lần duyệt.

## 6. Làm từng tập

Mỗi tập là một project bình thường trong `projects/`, chạy pipeline `storytelling-shorts` với kiểu hình `svg-2d`. Không có pipeline mới.

- **Duyệt trước:** khi bảng đề tài được duyệt, mỗi tập ghi một mục `approval_policy` vào `decision_log`, nói rõ người dùng đã duyệt trước các bước `idea`, `script`, `scene_plan`, `assets`. Bước `publish` vẫn chờ người dùng: đó là Duyệt 2. Cơ chế này có sẵn trong `skills/meta/checkpoint-protocol.md`.
- **Độ dài:** 45-60 giây. Kịch bản trong kho ngắn hơn 45 giây thì thêm chi tiết có nguồn, không kéo chậm giọng.
- **Giọng:** `Quang-Toan` là mặc định. Một giọng lồng cho mọi nhân vật.
- **Gói đăng:** làm luôn trước Duyệt 2. Thumbnail 9:16 lấy từ khung hình của tập, không dùng AI vẽ ảnh.

### Tên riêng và số trên phụ đề

Hiện phụ đề lấy đúng chữ đã gửi cho giọng đọc, nên số thành chữ và tên nước ngoài thành phiên âm. Tập kể chuyện có thật nào cũng dính.

Cần có: kịch bản ghi được cả hai cách viết (chữ hiện: `San José`, `33`; chữ đọc: `San Hô-xê`, `ba mươi ba`), giọng đọc dùng chữ đọc, phụ đề dùng chữ hiện, thời gian vẫn khớp. Tập cũ không khai báo gì thì ra kết quả y như trước.

Phụ đề cũng phải ngắt trang ở cuối câu và không cắt giữa từ ghép ("trú / ẩn"). `CaptionOverlay` đã nhận `pageBreakAfter`; danh sách từ ghép lấy từ `phrases.ts` của `story-lib`.

### Các tập không được giống nhau

Trước khi dựng, so với 3 tập gần nhất: cảnh mở đầu, thứ tự cỡ cảnh, bối cảnh chính, cách kết. Trùng từ hai điểm trở lên thì đổi. Không sao chép file cảnh từ tập khác.

### Tự kiểm, thay cho hai lần duyệt đã bỏ

Một tập chỉ được đưa vào Duyệt 2 khi qua hết:

1. Mọi số, ngày, tên trong lời đọc và trên hình có dòng nguồn; đã mở nguồn và thấy đúng.
2. Whisper nghe lại giọng, khớp lời đọc. Chỗ lệch thì đọc lại; vẫn lệch thì ghi vào danh sách nghi ngờ.
3. Tờ ảnh nháp của mọi cảnh đã được mở xem: không lệch khớp, không che chữ, chữ đọc được trên nền sáng.
4. Khung hình lấy đều trên bản cuối: không có đoạn đứng yên, không có khung đen.
5. 1080x1920, 30fps, khoảng -14 LUFS.

Sửa tối đa 2 vòng cho mỗi tập. Vòng sửa theo yêu cầu của người dùng ở Duyệt 2 không tính vào đây.

## 7. Khi hỏng giữa chừng

- Tập không qua tự kiểm sau 2 vòng: ghi "hỏng" kèm lý do, làm tập kế. Đề tài không đủ nguồn thì lấy đề tài dự phòng.
- VoiceStudio không chạy, hết dung lượng đĩa, hoặc 3 tập liên tiếp hỏng cùng lý do: dừng cả lô và báo.
- Tắt máy hoặc hết phiên: chạy lại lệnh thì tiếp tục từ bước dở, dựa vào bảng của lô và checkpoint của từng tập. Không làm lại tập đã xong.
- Render lần lượt, vì hai lệnh Remotion cùng lúc từng gây lỗi cache. Whisper chạy CPU khi VoiceStudio đang mở, vì chạy GPU từng bị đứng.

## 8. Ghép hai bộ hình

- Đưa `story-lib/src/lib` vào `remotion-composer/src/svg/story/`, gọi bằng `@svg-kit/story/...`: người, động vật, bản đồ, công trình, máy móc, xe tàu máy bay 3D, thẻ số. Khoảng 2.500 dòng. `d3-geo`, `topojson-client`, `world-atlas` đã có sẵn; có thể thiếu hai gói kiểu dữ liệu TypeScript.
- Mang theo `scenes/heroes.tsx` (cảnh hook đã vẽ cho 30 kịch bản) để tham khảo khi dựng, không dùng nguyên xi.
- Không mang theo: phần `preview`, tập Chile, `hudson/`. Thư mục gốc trong Downloads giữ nguyên.
- **Mỗi cảnh chỉ dùng người của một bộ.** Tôi đã so khung hình hai bộ: viền nâu, đầu to, má hồng khá gần nhau, nhưng mắt và độ chi tiết vẫn lệch nếu đứng cạnh nhau. Đồ vật thì trộn tự do.
- Chọn bộ nào theo cảnh: cần đi, ngồi, quay người, nói thì dùng bộ `tv`; cần nghề nghiệp (thợ mỏ, phi công, thợ lặn, phi hành gia) hoặc đám đông thì dùng bộ `story`.
- Vật mới vẽ nằm trong tập đó. Chỉ chuyển vào kho khi có tập thứ hai cần tới.

### Luật vẽ người thật

Hai project đang trái nhau. **[Tôi đề xuất]** Video làm theo lô theo luật chủ dự án đã đưa cho kênh này: người chung chung, có mặt, không giống người thật, không logo hay cờ, không nhãn "minh hoạ". Cảnh có người chết thì dùng bóng người hoặc thẻ tưởng niệm, không tả thương tích.

Video lẻ vẫn theo luật cũ của OpenMontage (bóng không mặt, có nhãn). Các chỗ đang ghi luật cũ phải được sửa cho nhất quán: `skills/svg-2d/SKILL.md`, `scene-plan-director.md`, `review-director.md`, `svg-video-studio/SKILL.md` (hai bản giống hệt nhau, có test canh).

Tập thuộc lô nhận ra bằng `brief.metadata.batch` (ví dụ `"2027-01"`).

## 9. File và dữ liệu

| Thứ | Ở đâu | Vào git? |
|---|---|---|
| Lệnh `/lo-video` | `.claude/commands/lo-video.md`, ngắn, trỏ tới file dưới | Có |
| Hướng dẫn làm lô | `skills/pipelines/storytelling-shorts/batch-director.md`, thêm vào `skills/INDEX.md` | Có |
| Bộ hình `story` | `remotion-composer/src/svg/story/` | Có |
| 30 kịch bản | `batches/kich-ban/` | Không |
| Bảng đề tài và trạng thái từng tập | `batches/<tháng>/plan.md` | Không |
| Nhạc | `assets/bgm/cuu-ho/`, `assets/bgm/hang-khong/` | Không |

- Repo trên GitHub là công khai. Kịch bản chưa đăng và nhạc tạo từ ElevenLabs không nên nằm ở đó, nên thêm vào `.gitignore`. Đổi lại: chúng chỉ có trên máy, cần tự sao lưu.
- `plan.md` là một file duy nhất cho cả người và máy đọc. Trạng thái: `chờ duyệt`, `đã duyệt`, `đang làm`, `chờ xem`, `xong`, `hỏng`.
- Việc điều phối nằm trong hướng dẫn cho agent, không viết chương trình điều phối, đúng luật của `AGENT_GUIDE.md`.

## 10. Nhạc và tiếng động

- Tập trong lô bật nhạc sẵn, khác mặc định của pipeline là không nhạc.
- Có 2 bài: cứu hộ (62 giây) và hàng không (bản dài 61,5 giây). Chuyện cứu hộ và lịch sử dùng bài đầu; tai nạn máy bay, tàu vũ trụ, khoa học dùng bài sau.
- Cả lô chỉ có 2 bài nên sẽ nghe khá giống nhau. Chấp nhận ở lô đầu; muốn thêm thì bỏ file vào `assets/bgm/<tên>/`.
- Tiếng động tạo bằng code (`make_sfx.py` của `svg-video-studio`), 0 credit. Không dùng các file `temp_*`.

## 11. Chi phí

- 0 credit cho giọng, hình, nhạc và tiếng động.
- Không gọi ElevenLabs, vidIQ hay API trả phí. Nếu có lúc cần thì báo số credit và chờ đồng ý.
- Thời gian và lượng token cho mỗi tập **chưa đo**. Mốc 3 đo rồi mới quyết 10, 20 hay 30.

## 12. Ba mốc

1. **Bộ hình và phụ đề.** Xem được: 3-4 ảnh tĩnh có cảnh trộn hai bộ (thợ mỏ, máy bay, bản đồ, nhân vật `tv`), và một đoạn ngắn có phụ đề "San José", "33". Test hình và phụ đề cũ vẫn qua.
2. **Skill lô và bảng đề tài.** Xem được: bảng đề tài thật cho lô đầu, do ba skill research tạo ra.
3. **Lô thử 3 tập.** Chạy trọn từ Duyệt 1 tới Duyệt 2, có một lần cố ý ngắt giữa chừng rồi chạy tiếp. Ghi lại thời gian và lỗi. Sau đó mới chạy lô 10/20/30.

## 13. Kiểm tra bằng máy

- Phụ đề hai cách viết: tên phiên âm, số, từ ghép, cuối câu, và trường hợp không khai báo gì.
- Bộ `story` biên dịch được trong `remotion-composer`, mỗi nhóm hình có một ảnh render không lỗi.
- Test có sẵn canh hai bản `svg-video-studio` giống nhau vẫn qua.

## 14. Để người xây tự quyết

- Cách khai báo chữ hiện và chữ đọc trong kịch bản.
- Cách đặt hình bộ `story` vào `Shot` của bộ `tv`, kể cả ánh sáng.
- Danh sách kênh để gom cho `yt-viral`, từ khóa cho `last30days`.
- Thứ tự cột trong `plan.md`.

## 15. Rủi ro đã biết

- **Kiếm tiền:** YouTube xét cả kênh và có thể tắt kiếm tiền nếu nội dung rập khuôn, hàng loạt ([trang trợ giúp](https://support.google.com/youtube/answer/1311392?hl=en)). Mục "không được giống nhau" giảm rủi ro, không xóa được.
- **Tốc độ:** vẽ riêng nghĩa là lô 30 tập có thể kéo dài nhiều đêm.
- **Chất lượng kịch bản:** không ai đọc trước khi dựng. Kịch bản đúng số liệu vẫn có thể nhạt; chỉ biết ở Duyệt 2.
